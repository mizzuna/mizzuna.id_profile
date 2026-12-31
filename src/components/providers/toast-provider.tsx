"use client";

import React, { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";

export function ToastProvider() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Dynamically import CSS on client to prevent render-blocking initial stylesheet
    import("react-toastify/dist/ReactToastify.css");
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      style={{ zIndex: 999999 }}
      toastClassName="!rounded-xl !shadow-lg !text-sm"
    />
  );
}
