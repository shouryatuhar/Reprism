import { NextResponse } from "next/server";
import { insertReport, sanitizeReportInput } from "@/lib/reports";
import { createRequestSupabase } from "@/lib/supabase/request";

export async function OPTIONS() {
  return new NextResponse(null, { status: 204 });
}

export async function POST(request: Request) {
  const { supabase, user } = await createRequestSupabase(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const input = sanitizeReportInput(body);
    const result = await insertReport(supabase, user.id, input);
    return NextResponse.json(result, { status: result.duplicate ? 200 : 201 });
  } catch (error) {
    const status = (error as { status?: number }).status || 400;
    const message = error instanceof Error ? error.message : "Invalid report";
    return NextResponse.json({ error: message }, { status });
  }
}
