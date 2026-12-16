import { useEffect, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function ImageUpload({ value, onChange, onBusyChange, label }: { value: string; onChange: (value: string) => void; onBusyChange?: (busy: boolean) => void; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewError, setPreviewError] = useState(false);
  const [preview, setPreview] = useState<{ url: string; value: string }>();
  useEffect(() => {
    if (!preview?.url.startsWith("blob:")) return;
    const objectUrl = preview.url;
    return () => URL.revokeObjectURL(objectUrl);
  }, [preview]);

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Choose a JPG, PNG or WebP photo."); return; }
    if (file.size > 10 * 1024 * 1024) { setError("Choose a photo smaller than 10 MB."); return; }
    setBusy(true);
    onBusyChange?.(true);
    let localPreviewUrl: string | undefined;
    try {
      const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("salon-media").upload(path, file, { contentType: file.type });
      if (uploadError) throw uploadError;
      const next = `/api/public/media?path=${path}`;
      localPreviewUrl = URL.createObjectURL(file);
      setPreview({ url: localPreviewUrl, value: next });
      setPreviewError(false);
      onChange(next);
    } catch (e) {
      if (localPreviewUrl) URL.revokeObjectURL(localPreviewUrl);
      setError(e instanceof Error ? e.message : "Photo upload failed. Please try again.");
    }
    finally { setBusy(false); onBusyChange?.(false); if (input.current) input.current.value = ""; }
  }
  return <div className="min-w-0 space-y-2"><input ref={input} aria-label={`Upload ${label}`} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void upload(e.target.files?.[0])} />{value && (previewError ? <div className="grid h-32 place-items-center rounded-md bg-secondary px-3 text-center text-sm text-muted-foreground">Photo preview unavailable. Choose the photo again.</div> : <img src={preview?.value === value ? preview.url : value} alt={label} onError={() => setPreviewError(true)} className="h-32 w-full rounded-md bg-secondary object-contain" />)}<div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>{busy ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}{busy ? "Uploading…" : value ? "Change photo" : "Choose photo"}</Button>{value && <Button type="button" variant="ghost" size="icon" title="Remove photo" aria-label={`Remove ${label}`} disabled={busy} onClick={() => onChange("")}><Trash2 /></Button>}</div>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}</div>;
}