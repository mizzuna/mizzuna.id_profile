"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Loader2,
  User,
  AtSign,
  FileText,
  Type,
  Heading,
  Image as ImageIcon,
  Link2,
  Settings,
} from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { FloatingInput } from "@/components/ui/floating-input";
import { SocialPlatformIcon } from "@/components/public/social-icons";
import { LinkIconPicker } from "@/components/portal/link-icon-picker";
import { SOCIAL_PLATFORM_META } from "@/lib/website-config";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swal";
import type {
  WebsiteProfileConfig,
  SocialPlatformKey,
  LinkItem,
} from "@/types/website";

interface WebsiteSettingsFormProps {
  initialProfile: WebsiteProfileConfig;
}

export function WebsiteSettingsForm({
  initialProfile,
}: WebsiteSettingsFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [username, setUsername] = useState(initialProfile.username);
  const [bio, setBio] = useState(initialProfile.bio);
  const [logoSubtitle, setLogoSubtitle] = useState(
    initialProfile.logoSubtitle || "DIGITAL & NETWORK SOLUTIONS",
  );
  const [sectionTitle, setSectionTitle] = useState(initialProfile.sectionTitle);
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatarUrl);
  const [socialLinks, setSocialLinks] = useState(initialProfile.socialLinks);
  const [links, setLinks] = useState<LinkItem[]>(initialProfile.links);
  const [isSaving, setIsSaving] = useState(false);

  const updateSocial = (
    key: SocialPlatformKey,
    patch: { url?: string; isVisible?: boolean },
  ) => {
    setSocialLinks((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  };

  const addLink = () => {
    const newItem: LinkItem = {
      id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: "",
      url: "https://",
      icon: "link",
      isActive: true,
      order: links.length + 1,
    };
    setLinks((prev) => [...prev, newItem]);
  };

  const updateLink = (id: string, patch: Partial<LinkItem>) => {
    setLinks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeLink = async (item: LinkItem) => {
    const confirmed = await confirmDelete(
      "Hapus Tombol Link?",
      `Tombol "${item.title || "Tanpa Judul"}" akan dihapus dari daftar. Jangan lupa klik Simpan.`,
    );
    if (!confirmed) return;
    setLinks((prev) => prev.filter((l) => l.id !== item.id));
    toastSuccess("Tombol link dihapus dari daftar.");
  };

  const moveLink = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    setLinks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((item, i) => ({ ...item, order: i + 1 }));
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const payload = {
        displayName,
        username,
        bio,
        logoSubtitle,
        sectionTitle,
        avatarUrl,
        theme: initialProfile.theme,
        socialLinks,
        links: links.map((l, idx) => ({ ...l, order: idx + 1 })),
      };

      const res = await fetch("/api/website", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toastError(data?.error || "Gagal menyimpan perubahan.");
        return;
      }

      if (data) {
        if (typeof data.displayName === "string") setDisplayName(data.displayName);
        if (typeof data.username === "string") setUsername(data.username);
        if (typeof data.bio === "string") setBio(data.bio);
        if (typeof data.logoSubtitle === "string") {
          setLogoSubtitle(data.logoSubtitle);
          window.dispatchEvent(
            new CustomEvent("mizzuna-brand-updated", {
              detail: { logoSubtitle: data.logoSubtitle },
            }),
          );
        }
        if (typeof data.sectionTitle === "string") setSectionTitle(data.sectionTitle);
        if (typeof data.avatarUrl === "string") setAvatarUrl(data.avatarUrl);
        if (data.links) setLinks(data.links);
        if (data.socialLinks) setSocialLinks(data.socialLinks);
      }
      router.refresh();
      toastSuccess("Pengaturan website berhasil disimpan.");
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-8">
      {/* Header */}
      <PageHeader
        title="Settings Website"
        description="Atur profil, ikon sosial media, dan tombol link untuk halaman publik /link."
        icon={Settings}
        actions={
          <button
            type="submit"
            disabled={isSaving}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all disabled:opacity-60 cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isSaving ? "Menyimpan..." : "Simpan"}</span>
          </button>
        }
      />

      {/* 1. Profil Section */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold">Profil Halaman /link</h2>
          <p className="text-xs text-muted-foreground">
            Informasi utama yang tampil di bagian atas kartu profil.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FloatingInput
            id="displayName"
            label="Nama Display"
            icon={User}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />

          <FloatingInput
            id="username"
            label="Username"
            icon={AtSign}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <div className="sm:col-span-2">
            <FloatingInput
              id="bio"
              label="Bio / Deskripsi Singkat"
              icon={FileText}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <FloatingInput
              id="logoSubtitle"
              label="Teks di Bawah Logo (Subtitle Logo)"
              icon={Type}
              value={logoSubtitle}
              onChange={(e) => setLogoSubtitle(e.target.value)}
            />
            <p className="text-[11px] text-muted-foreground pl-1">
              Tampil di bawah logo mizzuna.id pada header, footer, login, dan sidebar. Kosongkan jika ingin disembunyikan.
            </p>
          </div>

          <FloatingInput
            id="sectionTitle"
            label="Judul Bagian Tombol Link"
            icon={Heading}
            value={sectionTitle}
            onChange={(e) => setSectionTitle(e.target.value)}
          />

          <FloatingInput
            id="avatarUrl"
            label="Avatar URL"
            icon={ImageIcon}
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
          />
        </div>
      </section>

      {/* 2. Sosial Media Section */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold">Tombol Sosial Media</h2>
          <p className="text-xs text-muted-foreground">
            Atur URL dan sembunyikan/tampilkan ikon sosial media di halaman /link.
          </p>
        </div>

        <div className="space-y-4">
          {SOCIAL_PLATFORM_META.map((meta) => {
            const current = socialLinks.find((s) => s.key === meta.key) || {
              key: meta.key,
              label: meta.label,
              url: "",
              isVisible: false,
            };

            return (
              <div
                key={meta.key}
                className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-border bg-background/60 p-3.5"
              >
                <div className="flex items-center gap-2.5 sm:w-36 shrink-0">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-foreground">
                    <SocialPlatformIcon platform={meta.key} className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-semibold">{meta.label}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <FloatingInput
                    id={`social-${meta.key}`}
                    label={meta.placeholder}
                    value={current.url}
                    onChange={(e) =>
                      updateSocial(meta.key, { url: e.target.value })
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateSocial(meta.key, { isVisible: !current.isVisible })
                  }
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 h-14 text-xs font-bold border transition-colors shrink-0 sm:w-28 cursor-pointer ${
                    current.isVisible
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "border-border bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {current.isVisible ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      <span>Tampil</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      <span>Hide</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Long Rectangle Link Buttons Section */}
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">Daftar Tombol Link</h2>
            <p className="text-xs text-muted-foreground">
              Kelola tombol kotak panjang di halaman /link. Jika daftar banyak, halaman /link akan otomatis bisa di-scroll.
            </p>
          </div>

          <button
            type="button"
            onClick={addLink}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 px-4 py-2 text-xs font-bold transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Link</span>
          </button>
        </div>

        <div className="space-y-4">
          {links.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-border bg-background/60 p-4 space-y-3"
            >
              <div className="grid gap-4 sm:grid-cols-12 items-center">
                <div className="sm:col-span-4">
                  <FloatingInput
                    id={`link-title-${item.id}`}
                    label="Nama Button"
                    icon={Type}
                    value={item.title}
                    onChange={(e) =>
                      updateLink(item.id, { title: e.target.value })
                    }
                  />
                </div>

                <div className="sm:col-span-5">
                  <FloatingInput
                    id={`link-url-${item.id}`}
                    label="Link Tujuan (URL)"
                    icon={Link2}
                    value={item.url}
                    onChange={(e) =>
                      updateLink(item.id, { url: e.target.value })
                    }
                  />
                </div>

                <div className="sm:col-span-3">
                  <LinkIconPicker
                    value={item.icon || "link"}
                    onChange={(nextIcon) =>
                      updateLink(item.id, { icon: nextIcon })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveLink(idx, -1)}
                    disabled={idx === 0}
                    title="Geser ke atas"
                    aria-label="Geser ke atas"
                    className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLink(idx, 1)}
                    disabled={idx === links.length - 1}
                    title="Geser ke bawah"
                    aria-label="Geser ke bawah"
                    className="p-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs text-muted-foreground ml-1">
                    Urutan #{idx + 1}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateLink(item.id, { isActive: !item.isActive })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                      item.isActive
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-border bg-muted text-muted-foreground"
                    }`}
                  >
                    {item.isActive ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Tampil</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Hide</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeLink(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {links.length === 0 && (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Belum ada tombol link. Klik <strong>Tambah Link</strong> untuk menambahkan.
            </div>
          )}
        </div>
      </section>
    </form>
  );
}
