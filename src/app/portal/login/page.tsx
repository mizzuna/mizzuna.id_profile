"use client";

import "@/app/css/login.css";
import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Shield,
  User,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  MessageSquare,
  X,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { AppBrandLogo } from "@/components/brand/app-brand-logo";
import { CharacterMascot, MascotMood } from "@/components/auth/character-mascot";
import { FloatingInput } from "@/components/ui/floating-input";
import { toastError, toastSuccess } from "@/lib/swal";

export default function PortalLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isShaking, setIsShaking] = useState(false);
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const [mascotMood, setMascotMood] = useState<MascotMood>("idle");
  const [focusField, setFocusField] = useState<"username" | "password" | "otp" | null>(null);
  const [caretPosition, setCaretPosition] = useState(0);
  const [activeInputElement, setActiveInputElement] = useState<HTMLInputElement | null>(null);

  const usernameInputRef = useRef<HTMLInputElement | null>(null);
  const passwordInputRef = useRef<HTMLInputElement | null>(null);

  const triggerShake = () => {
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 600);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMessage("Mohon isi username dan password Anda.");
      setMascotMood("sad");
      triggerShake();
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setMascotMood("think");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username, password, remember }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const msg = data?.error || "Username/Email atau password salah.";
        setErrorMessage(msg);
        toastError(msg);
        setMascotMood("sad");
        triggerShake();
        return;
      }

      setMascotMood("joy");
      toastSuccess("Login berhasil! Mengalihkan ke dashboard...");
      setTimeout(() => {
        window.location.href = "/portal/dashboard";
      }, 600);
    } catch {
      setErrorMessage("Tidak dapat terhubung ke server.");
      setMascotMood("sad");
      triggerShake();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-8 sm:px-6 sm:py-12 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-500 relative overflow-hidden selection:bg-blue-600 selection:text-white">
      {/* Top Left Floating Back to Home Button */}
      <div className="fixed top-4 left-4 sm:top-6 sm:left-6 z-30">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-none transition-all duration-200 hover:scale-105 active:scale-95 group"
          title="Kembali ke Halaman Utama"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-slate-500 group-hover:text-sky-500 dark:group-hover:text-sky-400" />
          <span>Beranda</span>
        </Link>
      </div>

      {/* Background Ambience Glows */}
      <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[450px] bg-gradient-to-b from-sky-400/20 via-blue-500/10 to-transparent dark:from-sky-500/20 dark:via-blue-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-gradient-to-tr from-indigo-500/15 via-blue-400/10 to-transparent dark:from-indigo-600/15 dark:via-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[30%] right-[-10%] w-[450px] h-[450px] bg-gradient-to-bl from-cyan-400/15 via-sky-500/10 to-transparent dark:from-cyan-500/15 dark:via-sky-600/10 blur-[120px] pointer-events-none" />

      {/* Grid subtle background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30 dark:opacity-15 pointer-events-none" />

      {/* Top Brand Logo */}
      <div className="relative z-20 mb-2 flex flex-col items-center gap-3 animate-fade-in-down">
        <AppBrandLogo size="lg" href="/" />
      </div>

      {/* Main Form Container with Character Mascot Peeking */}
      <div className="relative z-20 w-full max-w-[420px] mx-auto mt-[120px] sm:mt-[140px]">
        <CharacterMascot
          mood={mascotMood}
          focusField={focusField}
          showPassword={showPassword}
          caretPosition={caretPosition}
          inputElement={activeInputElement}
          onPoke={() => {
            if (!errorMessage && !isLoading) {
              setMascotMood("giggle");
            }
          }}
        >
          {/* LIQUID GLASS CARD */}
          <div
            className={`character-auth-card rounded-3xl p-6 sm:p-8 transition-all duration-300 relative z-20 overflow-hidden bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 shadow-2xl shadow-slate-300/40 dark:shadow-black/60 ${
              isShaking ? "animate-card-shake" : ""
            }`}
          >
            {/* Subtle glossy sheen */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/40 dark:via-white/40 to-transparent pointer-events-none" />

            {/* Card Title */}
            <div className="text-center mb-6">
              <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-1 flex items-center justify-center gap-2">
                <span>Welcome Back!</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Sign in to continue to your account
              </p>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div className="mb-4 p-3 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 animate-in fade-in flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-500 dark:text-rose-400 shrink-0 mt-0.5" />
                <p className="font-medium text-xs text-rose-600 dark:text-rose-300 leading-snug">
                  {errorMessage}
                </p>
              </div>
            )}

            {/* Form Elements */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username / Email Floating Input */}
              <FloatingInput
                ref={usernameInputRef}
                id="username"
                name="email"
                type="text"
                label="Username / Email"
                icon={User}
                required
                autoFocus
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setCaretPosition(e.target.selectionStart || e.target.value.length);
                  setActiveInputElement(e.target);
                  if (mascotMood === "sad") setMascotMood("watch");
                }}
                onFocus={(e) => {
                  setFocusField("username");
                  setCaretPosition(e.target.selectionStart || e.target.value.length);
                  setActiveInputElement(e.target);
                  setMascotMood("watch");
                }}
                onBlur={() => {
                  setFocusField(null);
                  setMascotMood("idle");
                }}
              />

              {/* Password Floating Input */}
              <FloatingInput
                ref={passwordInputRef}
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                label="Password"
                icon={Lock}
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setCaretPosition(e.target.selectionStart || e.target.value.length);
                  setActiveInputElement(e.target);
                  if (mascotMood === "sad") setMascotMood(showPassword ? "peek" : "shy");
                }}
                onFocus={(e) => {
                  setFocusField("password");
                  setActiveInputElement(e.target);
                  setMascotMood(showPassword ? "peek" : "shy");
                }}
                onBlur={() => {
                  setFocusField(null);
                  setMascotMood("idle");
                }}
                rightElement={
                  <button
                    type="button"
                    onClick={() => {
                      const nextShow = !showPassword;
                      setShowPassword(nextShow);
                      if (focusField === "password") {
                        setMascotMood(nextShow ? "peek" : "shy");
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    title={showPassword ? "Sembunyikan password" : "Lihat password"}
                    tabIndex={-1}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-sky-500" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                }
              />

              {/* Remember Me Checkbox & Forgot Password */}
              <div className="flex items-center justify-between pt-0.5 px-1">
                <label className="flex items-center gap-2 cursor-pointer group select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-500 focus:ring-sky-500/30 focus:ring-offset-0"
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPasswordModal(true);
                    setMascotMood("surprised");
                  }}
                  className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:text-sky-500 dark:hover:text-sky-300 transition-colors cursor-pointer"
                >
                  Lupa password?
                </button>
              </div>

              {/* Submit Action Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 px-5 font-bold text-sm text-primary-foreground bg-primary hover:bg-primary/90 rounded-2xl shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border-none outline-none"
                >
                  {!isLoading ? (
                    <>
                      <span>Masuk ke Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memverifikasi Akun...</span>
                    </span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </CharacterMascot>
      </div>

      {/* Footer Text */}
      <div className="relative z-20 mt-6 sm:mt-8 text-center text-xs text-slate-500 dark:text-slate-400 animate-fade-in px-4">
        <p>&copy; {year} mizzuna.id. All rights reserved.</p>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 relative text-slate-900 dark:text-white">
            <button
              onClick={() => {
                setShowForgotPasswordModal(false);
                setMascotMood("idle");
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
              aria-label="Tutup modal"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <span>Bantuan Lupa Password</span>
            </h3>

            <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                Untuk alasan keamanan sistem, proses reset password akun ditangani langsung oleh Administrator.
              </p>
              <div className="pt-2">
                <a
                  href="#"
                  className="inline-flex items-center justify-center w-full gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 px-4 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02]"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Hubungi Admin</span>
                </a>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setShowForgotPasswordModal(false);
                  setMascotMood("idle");
                }}
                className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-medium px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
