import { ImagePlus, Link2, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadSareeImage } from "@/lib/cloud/uploads";

/**
 * Saree photography: upload files to Cloud storage, or paste a URL.
 * The first image is the card image on the storefront.
 */
export function ImageUploader({
  images,
  onChange,
}: {
  images: string[];
  onChange: (next: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        if (!file.type.startsWith("image/")) continue;
        uploaded.push(await uploadSareeImage(file));
      }
      if (uploaded.length > 0) {
        onChange([...images, ...uploaded]);
        toast.success(`${uploaded.length} photo${uploaded.length === 1 ? "" : "s"} uploaded`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function addUrl() {
    const trimmed = url.trim();
    if (!/^https?:\/\//.test(trimmed)) {
      toast.error("Paste a full https:// image link");
      return;
    }
    onChange([...images, trimmed]);
    setUrl("");
  }

  return (
    <div className="rounded-sm border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          Saree photos ({images.length})
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-7 rounded-sm px-2 text-[11px]"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? <Loader2 className="size-3 animate-spin" /> : <ImagePlus className="size-3" />}
          Upload
        </Button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      {images.length > 0 ? (
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-sm border border-border bg-secondary"
            >
              <img src={src} alt="" className="size-full object-cover" loading="lazy" />
              {index === 0 && (
                <span className="absolute top-1 left-1 rounded-sm bg-primary px-1 py-0.5 text-[9px] font-semibold tracking-wide text-primary-foreground uppercase">
                  Cover
                </span>
              )}
              <button
                type="button"
                aria-label="Remove photo"
                onClick={() => onChange(images.filter((_, i) => i !== index))}
                className="absolute top-1 right-1 rounded-sm bg-background/90 p-0.5 text-destructive opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-[11.5px] text-muted-foreground">
          No photos yet. Upload from your phone or laptop — the first one becomes the cover.
        </p>
      )}

      <div className="mt-2 flex gap-1.5">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute top-1/2 left-2 size-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="…or paste an image URL"
            className="h-8 rounded-sm pl-7 text-[12px]"
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-8 rounded-sm px-2 text-[11px]"
          onClick={addUrl}
        >
          Add
        </Button>
      </div>
    </div>
  );
}
