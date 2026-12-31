#!/bin/bash
set -euo pipefail

# ==============================================================================
# Script Name: start.sh
# Description: Menjalankan aplikasi Next.js full-stack mizzuna.id
# Usage:
#   ./start.sh              # Mode dev (port 3000)
#   ./start.sh dev 3005     # Mode dev di port custom
#   ./start.sh prod         # Build (jika belum ada) & mode production
#   ./start.sh prod 3005    # Mode production di port custom
# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

MODE="${1:-dev}"
PORT="${2:-${PORT:-3000}}"

# Pastikan dependencies sudah terinstall
if [ ! -d "node_modules" ]; then
  echo "[INFO] node_modules tidak ditemukan. Menjalankan pnpm install..."
  pnpm install
fi

cleanup() {
  echo -e "\n[INFO] Menghentikan server mizzuna.id..."
  exit 0
}
trap cleanup SIGINT SIGTERM

echo "========================================="
echo " Memulai mizzuna.id"
echo " Mode : $MODE"
echo " URL  : http://localhost:$PORT"
echo " API  : http://localhost:$PORT/api/health"
echo "========================================="

case "$MODE" in
  dev)
    exec pnpm exec next dev -p "$PORT"
    ;;
  prod|start)
    if [ ! -d ".next" ]; then
      echo "[INFO] Folder .next belum ada. Menjalankan pnpm build..."
      pnpm run build
    fi
    exec pnpm exec next start -p "$PORT"
    ;;
  build)
    exec pnpm run build
    ;;
  *)
    echo "[ERROR] Mode tidak dikenal: $MODE"
    echo "Gunakan: ./start.sh [dev|prod|build] [port]"
    exit 1
    ;;
esac
