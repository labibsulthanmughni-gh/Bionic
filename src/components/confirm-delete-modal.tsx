"use client";

import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";

interface ConfirmDeleteModalProps {
  open: boolean;
  itemLabel: string;
  placeholder?: string;
  onCancel: () => void;
  onConfirm: (reason: string) => Promise<void> | void;
}

export function ConfirmDeleteModal({
  open,
  itemLabel,
  placeholder = "Contoh: Salah input / data tidak berlaku",
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSubmitting(true);
    try {
      await onConfirm(reason.trim());
      setReason("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <form
        className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Konfirmasi Hapus Data
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Data ditandai terhapus (soft-delete) &amp; tercatat di log
              </p>
            </div>
          </div>
          <button
            aria-label="Tutup"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            onClick={onCancel}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-lg border border-rose-100 bg-rose-50/60 px-3 py-2.5 text-xs text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200">
            <span className="text-rose-600 dark:text-rose-400">Item: </span>
            <strong className="font-semibold">{itemLabel}</strong>
          </div>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Alasan Penghapusan <span className="text-rose-600">*</span>
            <input
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-rose-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
              onChange={(e) => setReason(e.target.value)}
              placeholder={placeholder}
              required
              value={reason}
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-800/40">
          <button
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            onClick={onCancel}
            type="button"
          >
            Batal
          </button>
          <button
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Menghapus..." : "Ya, Hapus Data"}
          </button>
        </div>
      </form>
    </div>
  );
}
