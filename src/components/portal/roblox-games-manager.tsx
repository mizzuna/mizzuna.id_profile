"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Gamepad2,
  Plus,
  Trash2,
  Save,
  Loader2,
  RefreshCw,
  Eye,
  EyeOff,
  Edit3,
  X,
  Link2,
  User,
  Type,
  Image as ImageIcon,
  ExternalLink,
  Users,
  ArrowLeft,
  ArrowRight,
  Star,
} from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { FloatingInput } from "@/components/ui/floating-input";
import { SocialPlatformIcon } from "@/components/public/social-icons";
import { confirmDelete, toastError, toastSuccess } from "@/lib/swal";
import { formatCompactNumber } from "@/lib/format-number";
import type { RobloxGameItem } from "@/types/roblox";

interface RobloxGamesManagerProps {
  initialGames: RobloxGameItem[];
}

interface GameFormState {
  id: string | null;
  gameUrl: string;
  title: string;
  developerName: string;
  discordUrl: string;
  imageUrl: string;
  iconUrl: string;
  placeId: string;
  universeId: string;
  playingCount: number;
  visitsCount: number;
  isActive: boolean;
}

const EMPTY_FORM: GameFormState = {
  id: null,
  gameUrl: "",
  title: "",
  developerName: "",
  discordUrl: "",
  imageUrl: "",
  iconUrl: "",
  placeId: "",
  universeId: "",
  playingCount: 0,
  visitsCount: 0,
  isActive: true,
};

export function RobloxGamesManager({ initialGames }: RobloxGamesManagerProps) {
  const router = useRouter();
  const [games, setGames] = useState<RobloxGameItem[]>(initialGames);
  const [form, setForm] = useState<GameFormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [fetchingMeta, setFetchingMeta] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!showForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowForm(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showForm]);

  const openCreateForm = () => {
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEditForm = (game: RobloxGameItem) => {
    setForm({
      id: game.id,
      gameUrl: game.gameUrl,
      title: game.title,
      developerName: game.developerName,
      discordUrl: game.discordUrl || "",
      imageUrl: game.imageUrl,
      iconUrl: game.iconUrl || "",
      placeId: game.placeId || "",
      universeId: game.universeId || "",
      playingCount: game.playingCount,
      visitsCount: game.visitsCount,
      isActive: game.isActive,
    });
    setShowForm(true);
  };

  const handleFetchMeta = async () => {
    if (!form.gameUrl.trim()) {
      toastError("Masukkan link game Roblox terlebih dahulu.");
      return;
    }

    setFetchingMeta(true);
    try {
      const res = await fetch("/api/roblox-games/fetch-meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: form.gameUrl.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toastError(data?.error || "Gagal mengambil data game dari Roblox.");
        return;
      }

      setForm((prev) => ({
        ...prev,
        title: data.title || prev.title,
        developerName: data.developerName || prev.developerName,
        imageUrl: data.imageUrl || prev.imageUrl,
        iconUrl: data.iconUrl || prev.iconUrl,
        placeId: data.placeId || prev.placeId,
        universeId: data.universeId || prev.universeId,
        playingCount: Number(data.playingCount || 0),
        visitsCount: Number(data.visitsCount || 0),
        gameUrl: data.canonicalUrl || prev.gameUrl,
      }));
      toastSuccess("Data & gambar berhasil diambil dari Roblox!");
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    } finally {
      setFetchingMeta(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.gameUrl.trim() || !form.developerName.trim() || !form.imageUrl.trim()) {
      toastError("Link Roblox, judul, developer, dan gambar wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const endpoint = form.id
        ? `/api/roblox-games/${form.id}`
        : "/api/roblox-games";
      const method = form.id ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toastError(data?.error || "Gagal menyimpan game Roblox.");
        return;
      }

      if (form.id) {
        setGames((prev) =>
          prev.map((g) => (g.id === form.id ? data.game : g)),
        );
        toastSuccess("Game Roblox berhasil diperbarui.");
      } else {
        setGames((prev) => [...prev, data.game]);
        toastSuccess("Game Roblox berhasil ditambahkan.");
      }

      setShowForm(false);
      setForm(EMPTY_FORM);
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (game: RobloxGameItem) => {
    try {
      const res = await fetch(`/api/roblox-games/${game.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...game, isActive: !game.isActive }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toastError(data?.error || "Gagal mengubah status game.");
        return;
      }
      setGames((prev) => prev.map((g) => (g.id === game.id ? data.game : g)));
      toastSuccess(
        data.game.isActive ? "Game ditampilkan di beranda." : "Game disembunyikan.",
      );
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    }
  };

  const handleDelete = async (game: RobloxGameItem) => {
    const confirmed = await confirmDelete(
      "Hapus Game Roblox?",
      `Game "${game.title}" akan dihapus dari halaman depan.`,
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/roblox-games/${game.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toastError("Gagal menghapus game Roblox.");
        return;
      }
      setGames((prev) => prev.filter((g) => g.id !== game.id));
      toastSuccess("Game Roblox berhasil dihapus.");
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server.");
    }
  };

  const persistOrder = async (nextGames: RobloxGameItem[], successMsg: string) => {
    const previousGames = games;
    const normalized = nextGames.map((g, idx) => ({ ...g, order: idx + 1 }));
    setGames(normalized);

    try {
      const res = await fetch("/api/roblox-games/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: normalized.map((g) => g.id) }),
      });
      if (!res.ok) {
        setGames(previousGames);
        toastError("Gagal menyimpan urutan game.");
        return;
      }
      toastSuccess(successMsg);
      router.refresh();
    } catch {
      setGames(previousGames);
      toastError("Tidak dapat terhubung ke server.");
    }
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= games.length) return;
    const next = [...games];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    void persistOrder(next, `Posisi "${moved.title}" dipindah ke #${target + 1}.`);
  };

  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const next = [...games];
    const [moved] = next.splice(index, 1);
    next.unshift(moved);
    void persistOrder(next, `"${moved.title}" dijadikan tampilan utama (#1).`);
  };

  return (
    <div className="space-y-6 pb-8 w-full">
      <PageHeader
        title="Roblox Games"
        description="Kelola kartu showcase game Roblox yang tampil di halaman depan."
        icon={Gamepad2}
        actions={
          <button
            type="button"
            onClick={openCreateForm}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Game</span>
          </button>
        }
      />

      {/* Create / Edit Form Modal */}
      {showForm &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
            <div
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150"
              onClick={() => setShowForm(false)}
            />
            <form
              onSubmit={handleSave}
              className="relative z-10 w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-border bg-card overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="flex items-center justify-between p-5 border-b border-border/70 shrink-0">
                <div>
                  <h3 className="text-base font-bold">
                    {form.id ? "Edit Game Roblox" : "Tambah Game Roblox Baru"}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Tempel link Roblox lalu klik <strong>Ambil Otomatis</strong> untuk menarik judul, developer &amp; gambar.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="p-2 rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
                  aria-label="Tutup modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid gap-6 lg:grid-cols-12 items-center">
            {/* Form Fields */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 min-w-0">
                  <FloatingInput
                    id="roblox-url"
                    label="Link Game Roblox"
                    icon={Link2}
                    required
                    value={form.gameUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, gameUrl: e.target.value }))
                    }
                  />
                </div>
                <button
                  type="button"
                  disabled={fetchingMeta}
                  onClick={handleFetchMeta}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 px-4 h-14 text-xs font-bold transition-colors shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {fetchingMeta ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  <span>
                    {fetchingMeta ? "Mengambil..." : "Ambil Otomatis"}
                  </span>
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <FloatingInput
                  id="roblox-title"
                  label="Nama Game"
                  icon={Type}
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                />

                <FloatingInput
                  id="roblox-dev"
                  label="Nama Developer"
                  icon={User}
                  required
                  value={form.developerName}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      developerName: e.target.value,
                    }))
                  }
                />
              </div>

              <FloatingInput
                id="roblox-discord"
                label="Link Discord (Opsional)"
                icon={Link2}
                value={form.discordUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, discordUrl: e.target.value }))
                }
              />

              <FloatingInput
                id="roblox-image"
                label="URL Gambar Cover (Otomatis dari Roblox)"
                icon={ImageIcon}
                required
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                }
              />
            </div>

            {/* Live Card Preview */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-end gap-2">
              <div className="w-full max-w-[215px] space-y-2">
                <span className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Preview Kartu
                </span>
                <div className="relative aspect-[3/3.6] w-full rounded-3xl overflow-hidden border border-border bg-slate-900 shadow-lg">
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt={form.title || "Preview"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-500 text-xs">
                      Belum ada gambar
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                  <div className="absolute top-3 right-3 h-8 w-8 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/15 flex items-center justify-center text-[#5865F2]">
                    <SocialPlatformIcon platform="discord" className="h-4 w-4" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-3.5 space-y-1.5 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300 truncate">
                      {form.developerName || "Developer"}
                    </p>
                    <p className="text-base font-black uppercase leading-tight text-white truncate">
                      {form.title || "Nama Game"}
                    </p>
                    <span className="inline-flex w-full items-center justify-center rounded-full bg-primary py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary-foreground">
                      Play Now
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 px-5 sm:px-6 py-4 border-t border-border/70 bg-muted/20 shrink-0">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold hover:bg-accent cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? "Menyimpan..." : "Simpan Game"}</span>
            </button>
          </div>
        </form>
      </div>,
      document.body,
    )}

      {/* List of Games */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((game, index) => (
          <div
            key={game.id}
            className={`rounded-2xl border bg-card overflow-hidden flex flex-col shadow-xs ${
              index === 0 ? "border-primary/60 ring-1 ring-primary/20" : "border-border"
            }`}
          >
            <div className="relative aspect-video bg-slate-900 overflow-hidden">
              <img
                src={game.imageUrl}
                alt={game.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold backdrop-blur-md ${
                    index === 0
                      ? "bg-primary text-primary-foreground"
                      : "bg-slate-900/80 text-white"
                  }`}
                >
                  #{index + 1}
                  {index === 0 && " Utama"}
                </span>
              </div>
              <div className="absolute top-2.5 right-2.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-md ${
                    game.isActive
                      ? "bg-emerald-500/90 text-white"
                      : "bg-slate-900/80 text-slate-300"
                  }`}
                >
                  {game.isActive ? "Tampil" : "Hide"}
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col gap-3">
              <div>
                <h3 className="text-base font-extrabold text-foreground truncate">
                  {game.title}
                </h3>
                <p className="text-xs text-muted-foreground truncate">
                  Developer: {game.developerName}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-[11px] font-semibold text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-emerald-500" />
                    {formatCompactNumber(game.playingCount)} main
                  </span>
                  <span>&bull;</span>
                  <span>{formatCompactNumber(game.visitsCount)} visits</span>
                </div>

                {/* Order Controls */}
                <div className="flex items-center gap-1">
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(index)}
                      title="Jadikan tampilan utama (#1)"
                      aria-label={`Jadikan ${game.title} tampilan utama`}
                      className="p-1.5 rounded-lg border border-border bg-background hover:bg-primary/10 hover:text-primary hover:border-primary/40 text-muted-foreground transition-colors cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleMove(index, -1)}
                    disabled={index === 0}
                    title="Geser lebih awal"
                    aria-label={`Geser ${game.title} lebih awal`}
                    className="p-1.5 rounded-lg border border-border bg-background hover:bg-accent text-muted-foreground hover:text-foreground disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 1)}
                    disabled={index === games.length - 1}
                    title="Geser lebih akhir"
                    aria-label={`Geser ${game.title} lebih akhir`}
                    className="p-1.5 rounded-lg border border-border bg-background hover:bg-accent text-muted-foreground hover:text-foreground disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-auto pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <a
                    href={game.gameUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg border border-border bg-background hover:bg-accent text-muted-foreground hover:text-foreground"
                    title="Buka di Roblox"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(game)}
                    className="p-2 rounded-lg border border-border bg-background hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer"
                    title={game.isActive ? "Sembunyikan" : "Tampilkan"}
                  >
                    {game.isActive ? (
                      <Eye className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(game)}
                    className="p-2 rounded-lg border border-border bg-background hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(game)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {games.length === 0 && (
          <div className="sm:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-border p-12 text-center space-y-2">
            <Gamepad2 className="h-8 w-8 mx-auto text-muted-foreground/60" />
            <p className="text-sm font-semibold text-foreground">
              Belum ada game Roblox
            </p>
            <p className="text-xs text-muted-foreground">
              Klik <strong>Tambah Game</strong> lalu tempel link game Roblox untuk menarik datanya otomatis.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
