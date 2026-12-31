import Swal from "sweetalert2";
import { toast, Bounce } from "react-toastify";

/**
 * Applies glassmorphism theme matching app colors (--card, --primary, etc.).
 */
function applyThemeToSwal() {
  const popup = Swal.getPopup?.();
  if (!popup) return;

  const isDark = document.documentElement.classList.contains("dark");
  const cs = getComputedStyle(document.documentElement);
  const themeHex = cs.getPropertyValue("--primary").trim() || "#3b82f6";
  const themeFg = cs.getPropertyValue("--primary-foreground").trim() || "#ffffff";
  const cardColor = cs.getPropertyValue("--card").trim();
  const cardFg = cs.getPropertyValue("--card-foreground").trim();
  const borderColor = cs.getPropertyValue("--border").trim();
  const mutedFg = cs.getPropertyValue("--muted-foreground").trim();
  const accentColor = cs.getPropertyValue("--accent").trim();
  const fgColor = cs.getPropertyValue("--foreground").trim();

  const styleId = "swal-theme-styles";
  let styleEl = popup.querySelector(
    `style[data-swal-style-id="${styleId}"]`,
  ) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.setAttribute("data-swal-style-id", styleId);
    popup.appendChild(styleEl);
  }

  styleEl.textContent = `
    .swal2-container {
      z-index: 99999 !important;
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
    }

    .swal2-popup {
      border-radius: 24px !important;
      background: ${cardColor} !important;
      border: 1px solid ${borderColor} !important;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, ${isDark ? "0.6" : "0.25"}) !important;
      padding: 2rem !important;
      font-family: inherit !important;
    }

    .swal2-title {
      font-weight: 700 !important;
      letter-spacing: -0.025em !important;
      margin-bottom: 0.5rem !important;
      color: ${fgColor} !important;
    }

    .swal2-html-container {
      font-size: 0.95rem !important;
      line-height: 1.6 !important;
      color: ${mutedFg} !important;
    }

    .swal2-input, .swal2-textarea {
      background: ${isDark ? "#0f172a" : "#f8fafc"} !important;
      border: 1px solid ${borderColor} !important;
      color: ${fgColor} !important;
      border-radius: 14px !important;
      font-size: 0.9rem !important;
      padding: 0.75rem 1rem !important;
      box-shadow: none !important;
      transition: all 0.2s ease !important;
    }

    .swal2-input:focus, .swal2-textarea:focus {
      border-color: ${themeHex} !important;
      box-shadow: 0 0 0 3px ${themeHex}25 !important;
      outline: none !important;
    }

    .swal2-actions {
      margin-top: 1.75rem !important;
      gap: 0.75rem !important;
      width: 100% !important;
    }

    .swal2-actions button {
      border-radius: 14px !important;
      padding: 0.75rem 1.5rem !important;
      font-weight: 600 !important;
      font-size: 0.9rem !important;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1) !important;
      text-transform: none !important;
      letter-spacing: normal !important;
      border: none !important;
      cursor: pointer !important;
    }

    .swal2-confirm {
      background: ${themeHex} !important;
      color: ${themeFg} !important;
      box-shadow: 0 4px 12px ${themeHex}44 !important;
    }

    .swal2-confirm:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 6px 16px ${themeHex}66 !important;
    }

    .swal2-confirm.swal-btn-danger {
      background: linear-gradient(135deg, #ef4444, #dc2626) !important;
      color: #fff !important;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3) !important;
    }

    .swal2-confirm.swal-btn-danger:hover {
      box-shadow: 0 6px 16px rgba(239, 68, 68, 0.5) !important;
    }

    .swal2-cancel {
      background: ${accentColor} !important;
      color: ${cardFg} !important;
      border: 1px solid ${borderColor} !important;
    }

    .swal2-cancel:hover {
      opacity: 0.85;
      transform: translateY(-2px) !important;
    }

    .swal2-icon {
      border-width: 3px !important;
      scale: 1.05;
      margin-bottom: 1.25rem !important;
    }

    .swal2-icon.swal2-success {
      border-color: #10b981 !important;
      color: #10b981 !important;
    }

    .swal2-icon.swal2-success .swal2-success-ring {
      border-color: rgba(16, 185, 129, 0.2) !important;
    }

    .swal2-icon.swal2-error {
      border-color: #ef4444 !important;
    }

    .swal2-icon.swal2-warning {
      border-color: #f59e0b !important;
    }

    .swal2-icon.swal2-question {
      border-color: ${themeHex} !important;
      color: ${themeHex} !important;
    }
  `;
}

function getSwalConfig() {
  const cs = getComputedStyle(document.documentElement);
  const fgColor = cs.getPropertyValue("--foreground").trim();
  return {
    background: "transparent",
    color: fgColor,
    heightAuto: false,
    buttonsStyling: false,
    showClass: {
      popup: "swal2-show",
    },
    hideClass: {
      popup: "swal2-hide",
    },
  };
}

export function fire(options: Record<string, unknown>) {
  const { didOpen: optionsDidOpen, ...restOptions } = options;
  const baseConfig = getSwalConfig();

  return Swal.fire({
    ...baseConfig,
    ...restOptions,
    didOpen: (popup) => {
      applyThemeToSwal();
      if (typeof optionsDidOpen === "function") optionsDidOpen(popup);
    },
  });
}

// ─── Toast helpers ───────────────────────────────────────────────────
export function toastSuccess(message: string) {
  toast.success(message, {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    transition: Bounce,
  });
}

export function toastError(message: string) {
  toast.error(message, {
    position: "top-right",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    transition: Bounce,
  });
}

export function toastInfo(message: string) {
  toast.info(message, {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    transition: Bounce,
  });
}

export function toastWarning(message: string) {
  toast.warning(message, {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    transition: Bounce,
  });
}

// ─── SweetAlert modal helpers ────────────────────────────────────────
export function alertSuccess(title: string, message: string) {
  return fire({
    title,
    text: message,
    icon: "success",
    confirmButtonText: "OK",
  });
}

export function alertError(title: string, message: string) {
  return fire({
    title,
    text: message,
    icon: "error",
    confirmButtonText: "Tutup",
  });
}

export async function confirmDelete(
  title = "Hapus Data?",
  text = "Tindakan ini tidak dapat dibatalkan!",
): Promise<boolean> {
  const result = await fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Ya, Hapus",
    cancelButtonText: "Batal",
    customClass: {
      confirmButton: "swal2-confirm swal-btn-danger",
      cancelButton: "swal2-cancel",
    },
  });
  return Boolean((result as { isConfirmed?: boolean }).isConfirmed);
}

export async function confirmLogout(
  title = "Keluar Akun?",
  text = "Apakah Anda yakin ingin logout dari portal?",
): Promise<boolean> {
  const result = await fire({
    title,
    text,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Ya, Keluar",
    cancelButtonText: "Batal",
    customClass: {
      confirmButton: "swal2-confirm swal-btn-danger",
      cancelButton: "swal2-cancel",
    },
  });
  return Boolean((result as { isConfirmed?: boolean }).isConfirmed);
}
