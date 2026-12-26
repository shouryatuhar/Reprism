import { uuid } from "@/lib/http";
import { resolveShare } from "@/lib/share-access";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: {
  params: Promise<{ shareToken: string; attachmentId: string }>;
}) {
  const { shareToken, attachmentId } = await params;
  if (!uuid.safeParse(attachmentId).success) return new Response(null, { status: 404 });
  const access = await resolveShare(shareToken);
  if (!access) return new Response(null, { status: 404 });

  const { admin, reportId } = access;
  const [attachment, report] = await Promise.all([
    admin.from("attachments").select("storage_path, mime_type").eq("report_id", reportId).eq("id", attachmentId).maybeSingle(),
    admin.from("reports").select("author_id").eq("id", reportId).maybeSingle(),
  ]);
  const data = attachment.data;
  if (!report.data || !data || !data.storage_path.startsWith(`${report.data.author_id}/${reportId}/`) || !["image/png", "image/jpeg", "image/webp"].includes(data.mime_type)) {
    return new Response(null, { status: 404 });
  }

  const { data: file } = await admin.storage.from("attachments").download(data.storage_path);
  if (!file) return new Response(null, { status: 404 });
  return new Response(file, {
    headers: {
      "Content-Type": data.mime_type,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}
