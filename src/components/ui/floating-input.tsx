"use client";

import React, { useState, forwardRef, useId } from "react";
import { Eye, EyeOff, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FloatingInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
  rightElement?: React.ReactNode;
}

export const FloatingInput = forwardRef<HTMLInputElement, FloatingInputProps>(
  ({ className, type = "text", label, icon: Icon, error, id, rightElement, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const [showPassword, setShowPassword] = useState(false);

    const isPasswordType = type === "password";
    const computedType = isPasswordType ? (showPassword ? "text" : "password") : type;

    return (
      <div className="relative w-full transform transition-all duration-300 hover:scale-[1.01]">
        {/* Leading Icon */}
        {Icon && (
          <div className="absolute left-3.5 top-7 -translate-y-1/2 flex items-center justify-center pointer-events-none text-slate-400 dark:text-slate-500 z-10">
            <Icon className="w-4 h-4" />
          </div>
        )}

        {/* Floating Input Element */}
        <input
          id={inputId}
          ref={ref}
          type={computedType}
          placeholder=" "
          className={cn(
            "block h-14 w-full text-sm text-foreground bg-white dark:bg-slate-900 rounded-xl border appearance-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0 focus:outline-hidden focus:ring-2 focus:ring-primary dark:focus:ring-primary focus:border-transparent peer transition-all duration-300",
            Icon ? "pl-10" : "pl-4",
            isPasswordType || rightElement ? "pr-12" : "pr-4",
            error
              ? "border-red-500 dark:border-red-500 focus:ring-red-500"
              : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700",
            className
          )}
          onWheel={(e) => {
            if (computedType === "number") {
              e.currentTarget.blur();
            }
            props.onWheel?.(e);
          }}
          {...props}
        />

        {/* Custom Right Element */}
        {rightElement && (
          <div className="absolute right-3 top-7 -translate-y-1/2 flex items-center z-10">
            {rightElement}
          </div>
        )}

        {/* Password Visibility Toggle */}
        {!rightElement && isPasswordType && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowPassword((prev) => !prev);
            }}
            className="absolute right-3 top-7 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200 dark:hover:text-slate-200 focus:outline-hidden transition-colors duration-200 cursor-pointer z-20"
            tabIndex={-1}
            title={showPassword ? "Sembunyikan password" : "Tampilkan password"}
          >
            {showPassword ? <EyeOff className="w-4 h-4 text-indigo-400" /> : <Eye className="w-4 h-4" />}
          </button>
        )}

        {/* Animated Floating Label */}
        <label
          htmlFor={inputId}
          className={cn(
            "absolute text-[11px] font-semibold duration-300 transform -translate-y-1/2 scale-90 top-0 z-10 origin-[0] bg-white dark:bg-slate-900 px-2 rounded-full pointer-events-none whitespace-nowrap border border-slate-200/80 dark:border-slate-700/80 shadow-xs max-w-[calc(100%-3rem)] truncate peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-[50%] peer-placeholder-shown:border-transparent peer-placeholder-shown:shadow-none peer-placeholder-shown:bg-transparent peer-focus:top-0 peer-focus:scale-90 peer-focus:-translate-y-1/2 peer-focus:bg-white peer-focus:dark:bg-slate-900 peer-focus:border-slate-200/80 peer-focus:dark:border-slate-700/80 peer-focus:shadow-xs rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto",
            Icon ? "left-8" : "left-2.5",
            error
              ? "text-red-500 dark:text-red-500 border-red-500/40"
              : "text-slate-600 dark:text-slate-400 peer-focus:text-primary dark:peer-focus:text-primary peer-focus:border-primary/40"
          )}
        >
          {label}
        </label>

        {/* Error Message */}
        {error && (
          <p className="mt-1.5 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

FloatingInput.displayName = "FloatingInput";

export interface FloatingTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
}

export const FloatingTextarea = forwardRef<HTMLTextAreaElement, FloatingTextareaProps>(
  ({ className, label, icon: Icon, error, id, rows = 3, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id || generatedId;

    return (
      <div className="relative w-full">
        {/* Leading Icon */}
        {Icon && (
          <div className="absolute left-3.5 top-4 flex items-center justify-center pointer-events-none text-slate-400 dark:text-slate-500 z-10">
            <Icon className="w-4 h-4" />
          </div>
        )}

        {/* Floating Textarea Element with resize-y */}
        <textarea
          id={textareaId}
          ref={ref}
          rows={rows}
          placeholder=" "
          className={cn(
            "block min-h-[90px] w-full text-sm text-foreground bg-white dark:bg-slate-900 rounded-xl border appearance-none focus:outline-hidden focus:ring-2 focus:ring-primary dark:focus:ring-primary focus:border-transparent peer transition-all duration-200 resize-y pt-4 pb-2",
            Icon ? "pl-10 pr-4" : "px-4",
            error
              ? "border-red-500 dark:border-red-500 focus:ring-red-500"
              : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700",
            className
          )}
          {...props}
        />

        {/* Animated Floating Label */}
        <label
          htmlFor={textareaId}
          className={cn(
            "absolute text-[11px] font-semibold duration-300 transform -translate-y-1/2 scale-90 top-0 z-10 origin-[0] bg-white dark:bg-slate-900 px-2 rounded-full pointer-events-none whitespace-nowrap border border-slate-200/80 dark:border-slate-700/80 shadow-xs max-w-[calc(100%-3rem)] truncate peer-placeholder-shown:scale-100 peer-placeholder-shown:top-4 peer-placeholder-shown:border-transparent peer-placeholder-shown:shadow-none peer-placeholder-shown:bg-transparent peer-focus:top-0 peer-focus:scale-90 peer-focus:-translate-y-1/2 peer-focus:bg-white peer-focus:dark:bg-slate-900 peer-focus:border-slate-200/80 peer-focus:dark:border-slate-700/80 peer-focus:shadow-xs",
            Icon ? "left-8" : "left-2.5",
            error
              ? "text-red-500 dark:text-red-500 border-red-500/40"
              : "text-slate-600 dark:text-slate-400 peer-focus:text-primary dark:peer-focus:text-primary peer-focus:border-primary/40"
          )}
        >
          {label}
        </label>

        {/* Error Message */}
        {error && (
          <p className="mt-1.5 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

FloatingTextarea.displayName = "FloatingTextarea";

export interface FloatingSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
  children: React.ReactNode;
}

export const FloatingSelect = forwardRef<HTMLSelectElement, FloatingSelectProps>(
  ({ className, label, icon: Icon, error, id, children, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id || generatedId;

    return (
      <div className="relative w-full transform transition-all duration-300 hover:scale-[1.01]">
        {/* Leading Icon */}
        {Icon && (
          <div className="absolute left-3.5 top-7 -translate-y-1/2 flex items-center justify-center pointer-events-none text-slate-400 dark:text-slate-500 z-10">
            <Icon className="w-4 h-4" />
          </div>
        )}

        {/* Floating Select Element */}
        <select
          id={selectId}
          ref={ref}
          className={cn(
            "block h-14 w-full text-sm font-medium text-foreground bg-white dark:bg-slate-900 rounded-xl border appearance-none focus:outline-hidden focus:ring-2 focus:ring-primary dark:focus:ring-primary focus:border-transparent peer transition-all duration-300 cursor-pointer pr-10",
            Icon ? "pl-10" : "pl-4",
            error
              ? "border-red-500 dark:border-red-500 focus:ring-red-500"
              : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700",
            className
          )}
          {...props}
        >
          {children}
        </select>

        {/* Custom Chevron Indicator */}
        <div className="absolute right-3.5 top-7 -translate-y-1/2 flex items-center justify-center pointer-events-none text-slate-400 dark:text-slate-500">
          <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Animated Floating Label */}
        <label
          htmlFor={selectId}
          className={cn(
            "absolute text-[11px] font-semibold duration-300 transform -translate-y-1/2 scale-90 top-0 z-10 origin-[0] bg-white dark:bg-slate-900 px-2 rounded-full pointer-events-none whitespace-nowrap border border-slate-200/80 dark:border-slate-700/80 shadow-xs max-w-[calc(100%-3rem)] truncate peer-focus:text-primary dark:peer-focus:text-primary peer-focus:border-primary/40",
            Icon ? "left-8" : "left-2.5",
            error
              ? "text-red-500 dark:text-red-500 border-red-500/40"
              : "text-slate-600 dark:text-slate-400"
          )}
        >
          {label}
        </label>

        {/* Error Message */}
        {error && (
          <p className="mt-1.5 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

FloatingSelect.displayName = "FloatingSelect";

