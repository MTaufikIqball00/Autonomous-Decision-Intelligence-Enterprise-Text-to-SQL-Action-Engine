"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

const THEME_KEY = "dta_theme";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(THEME_KEY);
    const isDark = saved === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      document.documentElement.classList.toggle("dark", next);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle color theme"
      title={dark ? "Switch to Light Canvas" : "Switch to Dark Canvas"}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
    >
      <Sparkles className="h-3.5 w-3.5 text-sky-600" />
      <span className="hidden md:inline">{dark ? "Dark" : "Light"}</span>
    </button>
  );
}
