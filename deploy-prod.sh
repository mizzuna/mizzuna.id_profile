#!/usr/bin/env bash

# ==============================================================================
# SCRIPT DEPLOYMENT SERVER PRODUCTION - MIZZUNA.ID (TANPA DOCKER / VIA PM2)
#
# Opsi:
#   bash deploy-prod.sh           -> Pull, install, prisma push, build & reload PM2
#   bash deploy-prod.sh --seed    -> Ikut jalankan prisma db seed
#   bash deploy-prod.sh --no-db   -> Lewati prisma db push
# ==============================================================================

set -euo pipefail

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
NC='\033[0m'

RUN_SEED=false
SKIP_DB=false

for arg in "$@"; do
    case "$arg" in
        --seed)
            RUN_SEED=true
            ;;
        --no-db)
            SKIP_DB=true
            ;;
    esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="${SERVER_PATH:-$SCRIPT_DIR}"
PM2_APP_NAME="${PM2_APP_NAME:-mizzuna-id}"
APP_PORT="${APP_PORT:-3000}"

cd "$PROJECT_DIR"

echo -e "${BLUE}======================================================${NC}"
echo -e "${BLUE}   🚀 DEPLOY PRODUCTION MIZZUNA.ID (TANPA DOCKER)     ${NC}"
echo -e "${BLUE}======================================================${NC}"
echo -e " Folder   : ${CYAN}${PROJECT_DIR}${NC}"
echo -e " PM2 App  : ${CYAN}${PM2_APP_NAME}${NC}"
echo -e " Port     : ${CYAN}${APP_PORT}${NC}"
echo -e "${BLUE}------------------------------------------------------${NC}"

# 1. PASTIKAN DIREKTORI UPLOAD & ENV ADA
echo -e "\n${YELLOW}[1/5] Memastikan direktori uploads & file .env tersedia...${NC}"
mkdir -p "$PROJECT_DIR/uploads/icons"
mkdir -p "$PROJECT_DIR/uploads/avatars"

if [ ! -f "$PROJECT_DIR/.env" ]; then
    if [ -f "$PROJECT_DIR/.env.example" ]; then
        cp "$PROJECT_DIR/.env.example" "$PROJECT_DIR/.env"
        echo -e "${RED}⚠ File .env baru dibuat dari .env.example. Silakan lengkapi DATABASE_URL & JWT_SECRET!${NC}"
    else
        echo -e "${RED}Error: File .env dan .env.example tidak ditemukan!${NC}"
        exit 1
    fi
fi
echo -e "${GREEN}✓ Direktori uploads & .env siap.${NC}"

# 2. CEK TOOLING (node, pnpm, pm2)
echo -e "\n${YELLOW}[2/5] Memeriksa pnpm & pm2...${NC}"
if ! command -v pnpm >/dev/null 2>&1; then
    echo -e "${CYAN}pnpm belum terpasang, mencoba mengaktifkan lewat corepack/npm...${NC}"
    if command -v corepack >/dev/null 2>&1; then
        corepack enable && corepack prepare pnpm@latest --activate
    else
        npm install -g pnpm
    fi
fi

if ! command -v pm2 >/dev/null 2>&1; then
    echo -e "${CYAN}pm2 belum terpasang, menginstall pm2 secara global...${NC}"
    npm install -g pm2
fi
echo -e "${GREEN}✓ node $(node -v), pnpm $(pnpm -v), pm2 $(pm2 -v)${NC}"

# 3. INSTALL DEPENDENCIES
echo -e "\n${YELLOW}[3/5] Menginstall dependencies (pnpm install)...${NC}"
pnpm install --frozen-lockfile || pnpm install
echo -e "${GREEN}✓ Dependencies siap.${NC}"

# 4. PRISMA GENERATE, DB PUSH & BUILD NEXT.JS
echo -e "\n${YELLOW}[4/5] Menjalankan Prisma & build Next.js...${NC}"
pnpm exec prisma generate

if [ "$SKIP_DB" = false ]; then
    if grep -q '^DATABASE_URL=' "$PROJECT_DIR/.env"; then
        pnpm exec prisma db push
        if [ "$RUN_SEED" = true ]; then
            pnpm run prisma:seed
        fi
    else
        echo -e "${YELLOW}⚠ DATABASE_URL tidak ditemukan di .env, melewati prisma db push.${NC}"
    fi
else
    echo -e "${CYAN}Melewati prisma db push (--no-db).${NC}"
fi

pnpm exec next build
echo -e "${GREEN}✓ Build production selesai.${NC}"

# 5. RESTART / START VIA PM2
echo -e "\n${YELLOW}[5/5] Memulai / me-reload aplikasi via PM2...${NC}"
if pm2 describe "$PM2_APP_NAME" >/dev/null 2>&1; then
    PORT="$APP_PORT" NODE_ENV=production pm2 restart "$PM2_APP_NAME" --update-env
else
    PORT="$APP_PORT" NODE_ENV=production pm2 start pnpm \
        --name "$PM2_APP_NAME" \
        --cwd "$PROJECT_DIR" \
        -- exec next start -p "$APP_PORT" -H 127.0.0.1
fi

pm2 save
pm2 status "$PM2_APP_NAME"

echo -e "\n${GREEN}✓ mizzuna.id aktif di http://127.0.0.1:${APP_PORT}${NC}"
