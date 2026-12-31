"use client";

import React, { useRef, useState } from "react";
import { Upload, Loader2, X, ChevronDown } from "lucide-react";
import {
  PRESET_LINK_ICONS,
  LinkButtonIcon,
  isCustomImageIcon,
} from "@/components/public/link-icon";

interface LinkIconPickerProps {
  value?: string;
  onChange: (nextIcon: string) => void;
}

export function LinkIconPicker({ value = "link", onChange }: LinkIconPickerProps) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isCustom = isCustomImageIcon(value);
  const currentPreset = PRESET_LINK_ICONS.find((p) => p.key === value);
  const displayLabel = isCustom
    ? "Gambar Custom"
    : currentPreset?.label || "Link";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/icon", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        setUploadError(data?.error || "Gagal mengupload gambar.");
        return;
      }

      onChange(data.url);
      setOpen(false);
    } catch {
      setUploadError("Gagal terhubung ke server.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-14 flex items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-sm hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          <LinkButtonIcon icon={value} size="sm" />
          <span className="truncate font-medium text-xs">{displayLabel}</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-40 w-72 rounded-2xl border border-border bg-card p-3.5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">
                Pilih Icon Lokal
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Tutup pemilih icon"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Grid Preset Icons */}
            <div className="grid grid-cols-5 gap-2">
              {PRESET_LINK_ICONS.map((preset) => {
                const IconComp = preset.icon;
                const active = value === preset.key;
                return (
                  <button
                    key={preset.key}
                    type="button"
                    title={preset.label}
                    aria-label={preset.label}
                    onClick={() => {
                      onChange(preset.key);
                      setOpen(false);
                    }}
                    className={`flex h-10 w-full items-center justify-center rounded-xl transition-all cursor-pointer ${
                      preset.colorClass
                    } ${
                      active
                        ? "ring-2 ring-primary ring-offset-2 ring-offset-card scale-105"
                        : "hover:scale-105"
                    }`}
                  >
                    <IconComp className="h-4 w-4" />
                  </button>
                );
              })}
            </div>

            <div className="h-px bg-border" />

            {/* Upload Custom Icon */}
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary/5 hover:bg-primary/10 px-3 py-2 text-xs font-bold text-primary transition-colors cursor-pointer disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>
                  {uploading ? "Mengupload..." : "Upload Gambar Icon"}
                </span>
              </button>
              <p className="text-[10px] text-muted-foreground text-center">
                PNG, JPG, WEBP, GIF (maks. 2 MB)
              </p>
              {uploadError && (
                <p className="text-[11px] font-medium text-rose-500 text-center">
                  {uploadError}
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
