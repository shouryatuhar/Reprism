import type { SupabaseClient } from "@supabase/supabase-js";
import type { ConsoleEvent, ReportStatus, ReproductionStep, Severity, VerificationResult } from "@reprism/shared";

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json | undefined };

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};
type Identified = { id: string };
type Created = Identified & { created_at: string };
type Updated = Created & { updated_at: string };
type Evidence = Identified & { report_id: string; timestamp: string };
type Scenario = { kind: "demo-checkout" | "manual"; notes?: string; origin?: string; expectedCheckoutStatus?: number };

export type Database = {
  public: {
    Tables: {
      profiles: Table<Updated & { display_name: string | null }, "id">;
      projects: Table<Updated & { owner_id: string; name: string; url: string | null; description: string | null }, "owner_id" | "name">;
      reports: Table<Updated & {
        project_id: string; author_id: string; idempotency_key: string | null; title: string;
        description: string; expected: string; actual: string; severity: Severity; status: ReportStatus;
        page_url: string; browser_metadata: Json; scenario: Scenario | null;
      }, "project_id" | "author_id" | "title">;
      reproduction_steps: Table<Evidence & {
        position: number; action: ReproductionStep["action"]; selector: string | null; label: string | null;
        url: string | null; metadata: Json;
      }, "report_id" | "position" | "action" | "timestamp">;
      console_events: Table<Evidence & { level: ConsoleEvent["level"]; message: string; source: string | null }, "report_id" | "level" | "message" | "timestamp">;
      network_events: Table<Evidence & { method: string; url: string; status: number | null; duration_ms: number | null; failed: boolean }, "report_id" | "method" | "url" | "timestamp">;
      attachments: Table<Created & { report_id: string; storage_path: string; mime_type: string; kind: string }, "report_id" | "storage_path">;
      share_links: Table<Created & {
        report_id: string; token_hash: string; created_by: string; revoked_at: string | null; expires_at: string | null;
      }, "report_id" | "token_hash" | "created_by">;
      verification_runs: Table<Created & {
        report_id: string; status: VerificationResult["status"]; scenario: Scenario | null;
        result: VerificationResult | null; screenshot_path: string | null;
        started_at: string | null; finished_at: string | null;
      }, "report_id">;
    };
    Views: Record<never, never>;
    Functions: {
      finish_verification: { Args: { run_id: string; outcome: VerificationResult }; Returns: boolean };
      submit_report: { Args: { report_id: string; payload: Json }; Returns: string };
      replace_report_steps: { Args: { target_id: string; patch: Json; steps: Json }; Returns: boolean };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

export type ReprismClient = SupabaseClient<Database>;
export type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
