"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  Camera,
  Trash2,
  Save,
  Loader2,
  KeyRound,
} from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { FloatingInput } from "@/components/ui/floating-input";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swal";

interface ProfileFormProps {
  initialUser: {
    name: string;
    email: string;
    role: string;
    avatarUrl?: string | null;
  };
}

export function ProfileForm({ initialUser }: ProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(initialUser.name || "");
  const [email, setEmail] = useState(initialUser.email || "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialUser.avatarUrl ?? null,
  );
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const avatarLetter = (name || initialUser.name || "A")[0]?.toUpperCase() || "A";

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toastError("File yang diupload harus berupa gambar.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toastError("Ukuran foto profil maksimal 5 MB.");
      return;
    }

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/avatar", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        toastError(data?.error || "Gagal mengupload foto profil.");
        return;
      }

      setAvatarUrl(data.url);
      toastSuccess("Foto profil diupload. Klik Simpan Profil untuk menerapkan.");
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    const confirmed = await confirmDelete(
      "Hapus Foto Profil?",
      "Foto profil akan dikembalikan ke inisial nama.",
    );
    if (!confirmed) return;
    setAvatarUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toastError("Nama dan email wajib diisi.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          avatarUrl,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toastError(data?.error || "Gagal memperbarui profil.");
        return;
      }

      if (data?.user) {
        setName(data.user.name);
        setEmail(data.user.email);
        setAvatarUrl(data.user.avatarUrl ?? null);
      }
      toastSuccess(data?.message || "Profil berhasil diperbarui!");
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toastError("Semua kolom password wajib diisi.");
      return;
    }
    if (newPassword.length < 6) {
      toastError("Password baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toastError("Konfirmasi password baru tidak cocok.");
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toastError(data?.error || "Gagal mengubah password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toastSuccess(data?.message || "Password berhasil diubah!");
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 pb-8 w-full">
      <PageHeader
        title="My Profile"
        description="Ubah nama, foto profil, email, dan password akun portal Anda."
        icon={User}
      />

      {/* Card 1: Profile Info & Avatar */}
      <form
        onSubmit={handleProfileSubmit}
        className="rounded-2xl border border-border bg-card overflow-hidden"
      >
        <div className="p-5 sm:p-6 border-b border-border/70">
          <h2 className="text-base font-bold">Informasi Profil</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Foto dan nama ini ditampilkan pada header dan sidebar portal.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Avatar Upload Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative h-24 w-24 shrink-0 rounded-2xl bg-primary/10 border-2 border-border flex items-center justify-center overflow-hidden text-3xl font-bold text-primary">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || "Foto profil"}
                  className="h-full w-full object-cover"
                />
              ) : (
                avatarLetter
              )}
              {uploadingAvatar && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 px-4 py-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Camera className="h-4 w-4" />
                  <span>{avatarUrl ? "Ganti Foto" : "Upload Foto"}</span>
                </button>

                {avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Hapus Foto</span>
                  </button>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Format PNG, JPG, atau WEBP. Ukuran maksimal 5 MB.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FloatingInput
              id="profile-name"
              label="Nama Lengkap"
              icon={User}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <FloatingInput
              id="profile-email"
              type="email"
              label="Email"
              icon={Mail}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end px-5 sm:px-6 py-4 border-t border-border/70 bg-muted/20">
          <button
            type="submit"
            disabled={isSavingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all disabled:opacity-60 cursor-pointer"
          >
            {isSavingProfile ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isSavingProfile ? "Menyimpan..." : "Simpan Profil"}</span>
          </button>
        </div>
      </form>

      {/* Card 2: Change Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="rounded-2xl border border-border bg-card overflow-hidden"
      >
        <div className="p-5 sm:p-6 border-b border-border/70">
          <h2 className="text-base font-bold flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary" />
            <span>Ubah Password</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pastikan password baru Anda minimal 6 karakter dan mudah diingat.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <FloatingInput
            id="current-password"
            type="password"
            label="Password Saat Ini"
            icon={Lock}
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <FloatingInput
              id="new-password"
              type="password"
              label="Password Baru"
              icon={Lock}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <FloatingInput
              id="confirm-password"
              type="password"
              label="Konfirmasi Password Baru"
              icon={Lock}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end px-5 sm:px-6 py-4 border-t border-border/70 bg-muted/20">
          <button
            type="submit"
            disabled={isSavingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all disabled:opacity-60 cursor-pointer"
          >
            {isSavingPassword ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            <span>{isSavingPassword ? "Memperbarui..." : "Ubah Password"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
