import { NextResponse } from "next/server";
import { z } from "zod";

export const uuid = z.string().uuid();

export function problem(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
