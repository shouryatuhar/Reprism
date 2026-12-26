import { NextResponse } from "next/server";
import { problem } from "@/lib/http";
import { MAX_REPORT_BYTES } from "@reprism/shared";
import { insertReport, sanitizeReportInput } from "@/lib/reports";
import { createRequestSupabase } from "@/lib/supabase/request";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204 });
}

export async function POST(request: Request) {
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    let size = 0;
    const chunks: Uint8Array[] = [];
    if (request.body) {
      const reader = request.body.getReader();
      for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
        size += chunk.value.byteLength;
        if (size > MAX_REPORT_BYTES) {
          await reader.cancel();
          return problem("Report is too large. Remove screenshots and try again.", 413);
        }
        chunks.push(chunk.value);
      }
    }
    const body: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    const input = sanitizeReportInput(body);
    const result = await insertReport(supabase, user.id, input);
    return NextResponse.json(result, { status: result.duplicate ? 200 : 201 });
  } catch (error) {
    const status = (error as { status?: number }).status || 400;
    const message = error instanceof Error ? error.message : "Invalid report";
    return NextResponse.json({ error: message }, { status });
  }
}
