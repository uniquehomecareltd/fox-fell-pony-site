import { useRef } from "react";
import { useUpload } from "@workspace/object-storage-web";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Upload, Link2, Video, ImageIcon, X } from "lucide-react";

interface MediaUploaderProps {
  value: string;
  onChange: (value: string) => void;
  accept: "image" | "video";
  label?: string;
  compact?: boolean;
  className?: string;
}

export function isStoragePath(v: string | null | undefined): boolean {
  return !!v?.startsWith("/api/storage/objects/");
}

export function MediaUploader({
  value,
  onChange,
  accept,
  label,
  compact,
  className,
}: MediaUploaderProps) {
  const mode: "url" | "upload" = isStoragePath(value) ? "upload" : "url";
  const fileRef = useRef<HTMLInputElement>(null);

  const { uploadFile, isUploading, progress } = useUpload({
    onSuccess: (resp) => {
      onChange(`/api/storage${resp.objectPath}`);
    },
  });

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadFile(file);
    e.target.value = "";
  };

  const switchToUrl = () => {
    if (isStoragePath(value)) onChange("");
  };

  const switchToUpload = () => {
    if (!isStoragePath(value)) onChange("");
  };

  const Icon = accept === "video" ? Video : ImageIcon;
  const iconSize = compact ? "h-3 w-3" : "h-3.5 w-3.5";

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <Label className={cn("flex items-center gap-1.5", compact && "text-xs")}>
          <Icon className={iconSize} />
          {label}
        </Label>
      )}

      <div className="flex gap-1 mb-2">
        <button
          type="button"
          onClick={switchToUrl}
          className={cn(
            "text-xs px-2.5 py-1 rounded-full border transition-colors flex items-center gap-1",
            mode === "url"
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          <Link2 className="h-3 w-3" />
          URL
        </button>
        <button
          type="button"
          onClick={switchToUpload}
          className={cn(
            "text-xs px-2.5 py-1 rounded-full border transition-colors flex items-center gap-1",
            mode === "upload"
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          <Upload className="h-3 w-3" />
          Upload
        </button>
      </div>

      {mode === "url" ? (
        <Input
          type="url"
          placeholder="https://…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="space-y-2">
          <input
            ref={fileRef}
            type="file"
            accept={accept === "image" ? "image/*" : "video/*"}
            className="hidden"
            onChange={handleFile}
            disabled={isUploading}
          />
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={isUploading}
              className="gap-1.5"
            >
              <Upload className="h-3.5 w-3.5" />
              {isUploading
                ? `Uploading ${progress}%…`
                : value
                ? "Replace file"
                : "Choose file"}
            </Button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-muted-foreground hover:text-destructive transition-colors"
                aria-label="Remove"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {isUploading && (
            <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-primary h-full rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {value && isStoragePath(value) && (
            accept === "image" ? (
              <img
                src={value}
                alt="uploaded"
                className="h-24 w-auto rounded-md border border-border object-cover"
              />
            ) : (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                <Video className="h-3.5 w-3.5" />
                View uploaded video
              </a>
            )
          )}
        </div>
      )}
    </div>
  );
}
