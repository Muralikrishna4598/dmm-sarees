import { supabase } from "@/integrations/supabase/client";

/**
 * Saree photography uploads.
 *
 * Files land in the public `saree-images` bucket; only an admin may write
 * (enforced by the storage policies), and the returned public URL is what the
 * product record stores.
 */

const BUCKET = "saree-images";

export async function uploadSareeImage(file: File): Promise<string> {
  const extension = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension || "jpg"}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || "image/jpeg",
  });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  if (!data.publicUrl) throw new Error("The image uploaded but no URL came back.");
  return data.publicUrl;
}
