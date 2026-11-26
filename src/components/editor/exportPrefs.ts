"use client";
import { create } from "zustand";
import type { ExportFormat } from "@/lib/editor/export";

export type SizePreset = 512 | 1024 | 2048 | "custom";

type Prefs = {
  open: boolean;
  format: ExportFormat;
  size: SizePreset;
  customW: number;
  customH: number;
  quality: number;
  transparent: boolean;
  suffix: string;
  set: (p: Partial<Omit<Prefs, "set">>) => void;
};

export const useExportPrefs = create<Prefs>((set) => ({
  open: false,
  format: "png",
  size: 1024,
  customW: 1080,
  customH: 1080,
  quality: 92,
  transparent: false,
  suffix: "",
  set: (p) => set(p),
}));
