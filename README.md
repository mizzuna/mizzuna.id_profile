# mizzuna.id

Website profil, showcase game Roblox, halaman tautan publik (`/link`), dan portal admin berbasis **Next.js full-stack** (App Router + API Route Handlers + PostgreSQL/Prisma 7).

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![pnpm](https://img.shields.io/badge/pnpm-12.6-F69220?style=flat&logo=pnpm)](https://pnpm.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7.10-2D3748?style=flat&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat&logo=postgresql)](https://www.postgresql.org/)
[![GitHub](https://img.shields.io/badge/Repo-mizzuna.id__profile-181717?style=flat&logo=github)](https://github.com/mizzuna/mizzuna.id_profile)

## Daftar Halaman & Endpoint

| Route | Akses | Keterangan |
| --- | --- | --- |
| `/` | Publik | Beranda showcase game Roblox (3D Cover-Flow) |
| `/link` | Publik | Halaman profil tautan standalone (tanpa header/footer) |
| `/news` | Publik | Coming Soon |
| `/profile` | Publik | Coming Soon |
| `/portal/login` | Publik | Halaman login portal admin |
| `/portal/dashboard` | Login | Dashboard portal admin |
| `/portal/roblox-games` | Login | Kelola kartu & urutan game Roblox |
| `/portal/settings/website` | Login | Kelola profil `/link`, subtitle logo, sosial media & tombol link |
| `/portal/settings/profile` | Login | Ubah nama, email, foto profil & password |
| `/api/health` | Publik | Health check service |

## Fitur Utama

### Halaman Publik
- **Beranda (`/`)**: 3D Cover-Flow carousel ala PlayStation/Xbox untuk menampilkan game Roblox (circular loop, support scroll mouse, drag/swipe, tombol panah, dan keyboard `←`/`→`). Menampilkan thumbnail otomatis dari API Roblox, jumlah pemain live, nama developer, logo Discord, dan tombol **Play Now**.
- **Profil Tautan (`/link`)**: halaman standalone (tanpa header & footer) bergaya Linktree dengan tombol kembali, tombol share/salin link, ikon sosial media (`Discord`, `Email`, `WhatsApp`, `Telegram`, `TikTok`, `YouTube`, `Instagram`), dan daftar tombol tautan yang bisa di-scroll.
- **News (`/news`) & Profile (`/profile`)**: halaman `Coming Soon`.
- **Tema Dinamis**: light/dark mode dan pilihan 18 warna tema melalui tombol tema mengambang.

### Portal Admin (`/portal/*`)
- **Login (`/portal/login`)**: autentikasi HTTP-only JWT cookie (`jose` + `bcryptjs`) dengan desain glassmorphism dan maskot interaktif.
- **Dashboard (`/portal/dashboard`)**: ringkasan portal dengan sidebar collapsible, mobile drawer, jam & tanggal live WIB, global search (`⌘K` / `Ctrl+K`), dan notifikasi.
- **Roblox Games (`/portal/roblox-games`)**: tambah, edit, hapus, hide/tampil, dan atur urutan tampil game (termasuk tombol **★ Utama**). Cukup tempel link game Roblox dan klik **Ambil Otomatis** untuk menarik judul, nama developer, gambar cover, dan statistik pemain langsung dari API resmi Roblox.
- **Settings Website (`/portal/settings/website`)**: kelola nama display, username, bio, teks subtitle logo (`mizzuna.id`), judul section, avatar, 7 tautan sosial media (URL & toggle tampil/hide), serta daftar tombol `/link` lengkap dengan pemilih icon lokal dan upload gambar custom.
- **My Profile (`/portal/settings/profile`)**: ubah nama, email, foto profil (upload lokal), dan ganti password akun.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript 5
- **Styling**: Tailwind CSS 4, `next-themes`, `lucide-react`
- **Database**: PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)
- **Auth & Security**: `bcryptjs`, `jose` (JWT HTTP-only cookie), rate limiting, same-origin check, validasi URL & magic bytes upload gambar, security headers
- **UI Feedback**: `sweetalert2`, `react-toastify`, `nextjs-toploader`

## Struktur Folder

```text
mizzuna.id/
├── prisma/
│   ├── schema.prisma          # Model User, WebsiteProfile, ProfileLink, RobloxGame
│   └── seed.ts                # Seeder akun admin & profil default /link
├── public/
│   └── images/                # Aset logo mizzuna.id
├── src/
│   ├── app/
│   │   ├── (public)/          # /, /news, /profile
│   │   ├── link/              # /link (standalone tanpa header/footer)
│   │   ├── portal/
│   │   │   ├── login/         # /portal/login
│   │   │   └── (protected)/   # /portal/dashboard, /portal/roblox-games, /portal/settings/*
│   │   └── api/               # auth, profile, website, roblox-games, upload, uploads, health
│   ├── components/
│   │   ├── auth/              # Maskot login interaktif
│   │   ├── brand/             # AppBrandLogo
│   │   ├── portal/            # PortalShell, PageHeader, forms, global search
│   │   ├── providers/         # ThemeProvider & ToastProvider
│   │   ├── public/            # Navbar, footer, RobloxShowcase, LinkProfileView
│   │   └── ui/                # FloatingInput, FloatingThemeButton
│   └── lib/                   # prisma, auth, security, roblox, swal, website-config/service
├── prisma.config.ts
├── start.sh                   # Helper menjalankan dev/prod/build
└── .env.example
```

## Cara Menjalankan (Lokal)

1. **Install dependency**
   ```bash
   pnpm install
   ```

2. **Siapkan environment**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan nilai di `.env`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/mizzuna_id?schema=public"
   JWT_SECRET="ganti-dengan-secret-random-minimal-32-karakter"
   ADMIN_EMAIL="admin@mizzuna.id"
   ADMIN_PASSWORD="ganti-password-aman"
   ADMIN_NAME="Admin Mizzuna"
   ```

3. **Sinkronisasi database & jalankan seeder**
   ```bash
   pnpm prisma:push
   pnpm prisma:seed
   ```

4. **Jalankan aplikasi**
   ```bash
   # Mode development (default port 3000)
   ./start.sh

   # Port custom
   ./start.sh dev 3005

   # Mode production
   ./start.sh prod
   ```

## Akun Default Seeder

Jika `ADMIN_EMAIL` / `ADMIN_PASSWORD` tidak diubah di `.env`:

- **Email**: `admin@mizzuna.id`
- **Password**: `admin123`
- **Role**: `ADMIN`

> Segera ubah password setelah login pertama melalui `/portal/settings/profile`.

## Scripts

| Perintah | Deskripsi |
| --- | --- |
| `pnpm dev` | Menjalankan server development Next.js |
| `pnpm build` | Menjalankan `prisma generate && next build` |
| `pnpm start` | Menjalankan server production |
| `pnpm lint` | Menjalankan ESLint |
| `pnpm prisma:generate` | Generate Prisma Client ke `src/generated/prisma` |
| `pnpm prisma:push` | Push schema Prisma ke PostgreSQL |
| `pnpm prisma:seed` | Menjalankan seeder akun admin & profil default |
| `pnpm prisma:studio` | Membuka Prisma Studio |
| `./start.sh [dev\|prod\|build] [port]` | Helper runner aplikasi |

## Keamanan

- JWT session disimpan di cookie `httpOnly` (`sameSite: "lax"`, `secure` pada mode production).
- Endpoint mutasi (`POST`/`PUT`/`DELETE`) dilindungi pengecekan `Origin`, autentikasi session, dan otorisasi role (`ADMIN`/`SUPER_ADMIN`).
- Rate limiting in-memory pada login, ubah password, upload file, dan fetch metadata Roblox.
- Validasi URL aman (`http:`, `https:`, `mailto:`, dan path lokal `/...`) untuk mencegah skema berbahaya.
- Validasi isi file gambar (magic bytes) pada upload icon & foto profil; file disimpan di `uploads/` (di-ignore Git).
- Security headers aktif di `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
