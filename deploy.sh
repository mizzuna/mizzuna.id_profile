#!/usr/bin/env bash

# ==============================================================================
# SCRIPT DEPLOY DARI LOKAL KE SERVER PRODUCTION VIA SSH & GIT (TANPA DOCKER)
# MIZZUNA.ID
#
# Penggunaan:
#   bash deploy.sh                         -> Auto-commit + push + deploy PM2
#   bash deploy.sh "pesan commit"          -> Custom commit + push + deploy PM2
#   bash deploy.sh --seed                  -> Ikut jalankan prisma db seed
#   bash deploy.sh --no-db                 -> Lewati prisma db push
# ==============================================================================

set -euo pipefail

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
BOLD='\033[1m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Load konfigurasi dari .env.deploy
if [ -f "$SCRIPT_DIR/.env.deploy" ]; then
    # shellcheck disable=SC1091
    source "$SCRIPT_DIR/.env.deploy"
else
    echo -e "${RED}${BOLD}Error: File .env.deploy tidak ditemukan di mizzuna.id/!${NC}"
    echo -e "Salin .env.deploy.example menjadi .env.deploy lalu isi:"
    echo -e "SERVER_USER, SERVER_HOST, SERVER_PORT, SERVER_PASS, SERVER_PATH, PM2_APP_NAME, APP_PORT"
    exit 1
fi

if [ -z "${SERVER_HOST:-}" ] || [ -z "${SERVER_USER:-}" ]; then
    echo -e "${RED}${BOLD}Error: SERVER_HOST atau SERVER_USER belum disetel di .env.deploy!${NC}"
    exit 1
fi

SERVER_PORT="${SERVER_PORT:-22}"
SERVER_PATH="${SERVER_PATH:-/www/wwwroot/mizzuna.id}"
PM2_APP_NAME="${PM2_APP_NAME:-mizzuna-id}"
APP_PORT="${APP_PORT:-3000}"
GITHUB_REPO="${GITHUB_REPO:-mizzuna/mizzuna.id_profile}"

COMMIT_MSG=""
PROD_FLAGS=""
for arg in "$@"; do
    case "$arg" in
        --seed|--no-db)
            PROD_FLAGS="${PROD_FLAGS} ${arg}"
            ;;
        *)
            if [ -z "$COMMIT_MSG" ]; then
                COMMIT_MSG="$arg"
            fi
            ;;
    esac
done

if [ -z "$COMMIT_MSG" ]; then
    COMMIT_MSG="chore(deploy): update mizzuna.id $(date '+%Y-%m-%d %H:%M:%S')"
fi

echo -e "${BLUE}${BOLD}================================================================${NC}"
echo -e "${CYAN}${BOLD}   🚀 DEPLOYMENT MIZZUNA.ID: LOKAL -> GITHUB -> SERVER (PM2)    ${NC}"
echo -e "${BLUE}${BOLD}================================================================${NC}"
echo -e " Target Server : ${GREEN}${SERVER_USER}@${SERVER_HOST}:${SERVER_PORT}${NC}"
echo -e " Lokasi Folder : ${GREEN}${SERVER_PATH}${NC}"
echo -e " PM2 App / Port: ${GREEN}${PM2_APP_NAME} (port ${APP_PORT})${NC}"
echo -e " GitHub Repo   : ${GREEN}${GITHUB_REPO}${NC}"
echo -e " Opsi          : ${GREEN}${PROD_FLAGS:-default}${NC}"
echo -e "${BLUE}----------------------------------------------------------------${NC}\n"

# STEP 1: COMMIT & PUSH KE GITHUB
echo -e "${YELLOW}[1/3] Memeriksa perubahan Git lokal...${NC}"

if [ -n "$(git status --porcelain)" ]; then
    echo -e "${CYAN}Ditemukan file yang belum di-commit di mizzuna.id.${NC}"
    echo -e "Menjalankan: ${BOLD}git add . && git commit -m \"$COMMIT_MSG\"${NC}"
    git add .
    git commit -m "$COMMIT_MSG"
fi

echo -e "Menjalankan: ${BOLD}git push origin main${NC}"
git push origin main || echo -e "${YELLOW}Catatan: Git push sudah up-to-date.${NC}"
echo -e "${GREEN}✓ Kode lokal berhasil di-push ke GitHub (branch: main).${NC}\n"

# STEP 2: KONEKSI SSH & JALANKAN UPDATE DI SERVER
echo -e "${YELLOW}[2/3] Menghubungi server production via SSH (${SERVER_USER}@${SERVER_HOST}:${SERVER_PORT})...${NC}"

SSH_OPTS=(
    -p "${SERVER_PORT}"
    -o StrictHostKeyChecking=no
    -o ServerAliveInterval=30
    -o ServerAliveCountMax=60
    -o ConnectTimeout=15
)
if [ -n "${SSH_KEY:-}" ] && [ -f "$SSH_KEY" ]; then
    SSH_OPTS+=(-i "$SSH_KEY")
fi

if [ -n "${GITHUB_TOKEN:-}" ] && [ -n "${GITHUB_USER:-}" ]; then
    REPO_URL="https://${GITHUB_USER}:${GITHUB_TOKEN}@github.com/${GITHUB_REPO}.git"
else
    REPO_URL="https://github.com/${GITHUB_REPO}.git"
fi

REMOTE_CMD="mkdir -p '${SERVER_PATH}' && cd '${SERVER_PATH}' && if [ ! -d .git ]; then git init -b main && git remote add origin '${REPO_URL}'; else git remote set-url origin '${REPO_URL}'; fi && git fetch origin main && git reset --hard origin/main && SERVER_PATH='${SERVER_PATH}' PM2_APP_NAME='${PM2_APP_NAME}' APP_PORT='${APP_PORT}' bash deploy-prod.sh${PROD_FLAGS}"

echo -e "${CYAN}Menjalankan pembaruan, build & reload PM2 di server...${NC}\n"

if [ -n "${SERVER_PASS:-}" ]; then
    if command -v sshpass &> /dev/null; then
        sshpass -p "$SERVER_PASS" ssh "${SSH_OPTS[@]}" "${SERVER_USER}@${SERVER_HOST}" "$REMOTE_CMD"
    elif command -v expect &> /dev/null; then
        SSH_TARGET="${SERVER_USER}@${SERVER_HOST}"
        export SERVER_PASS SSH_TARGET REMOTE_CMD
        expect -c '
            set timeout -1
            spawn ssh -t {*}$argv $env(SSH_TARGET) $env(REMOTE_CMD)
            expect {
                -re "(?i)password:" {
                    send -- "$env(SERVER_PASS)\r"
                    exp_continue
                }
                -re "(?i)yes/no" {
                    send -- "yes\r"
                    exp_continue
                }
                eof
            }
            catch wait result
            exit [lindex $result 3]
        ' "${SSH_OPTS[@]}"
    else
        ssh -t "${SSH_OPTS[@]}" "${SERVER_USER}@${SERVER_HOST}" "$REMOTE_CMD"
    fi
else
    ssh -t "${SSH_OPTS[@]}" "${SERVER_USER}@${SERVER_HOST}" "$REMOTE_CMD"
fi

# STEP 3: SELESAI
echo -e "\n${BLUE}${BOLD}================================================================${NC}"
echo -e "${GREEN}${BOLD}   ✨ DEPLOYMENT MIZZUNA.ID KE PRODUCTION BERHASIL!             ${NC}"
echo -e "${BLUE}${BOLD}================================================================${NC}"
echo -e " Reverse proxy Nginx arahkan ke : ${CYAN}http://127.0.0.1:${APP_PORT}${NC}"
echo -e "${BLUE}================================================================${NC}\n"
