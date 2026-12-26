import type { ReprismClient } from "./supabase/database";

export async function removeAttachmentTree(client: ReprismClient, prefix: string) {
  const bucket = client.storage.from("attachments");
  while (true) {
    const { data, error } = await bucket.list(prefix, { limit: 100 });
    if (error) throw error;
    if (!data.length) return;

    const files: string[] = [];
    for (const entry of data) {
      const path = `${prefix}/${entry.name}`;
      if (entry.id) files.push(path);
      else await removeAttachmentTree(client, path);
    }
    if (files.length) {
      const { error: removeError } = await bucket.remove(files);
      if (removeError) throw removeError;
    }
  }
}
