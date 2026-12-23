"use client";

import { useActionState } from "react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import type { MediaActionState } from "./model";

export function MediaDeleteButton({
  action,
  initialState,
}: {
  action: (state: MediaActionState) => Promise<MediaActionState>;
  initialState: MediaActionState;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  return (
    <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
      <h2 className="font-bold text-red-950">Hapus gambar</h2>
      <p className="mt-1 text-sm leading-6 text-red-900">
        Gambar dan berkasnya akan dihapus permanen. Jika gambar ini utama,
        gambar tersisa dengan urutan terendah akan menggantikannya.
      </p>
      <Dialog>
        <DialogTrigger className="mt-4 min-h-11 rounded-lg bg-red-700 px-4 font-semibold text-white">
          Hapus gambar
        </DialogTrigger>
        <DialogContent
          showCloseButton={false}
          className="rounded-xl bg-white p-6 text-slate-950"
        >
          <DialogTitle>Hapus gambar ini?</DialogTitle>
          <DialogDescription className="text-slate-700">
            Berkas tidak dapat dikembalikan setelah dihapus.
          </DialogDescription>
          {state.message ? (
            <p role="alert" className="text-sm font-semibold text-red-900">
              {state.message}
            </p>
          ) : null}
          <form
            action={formAction}
            className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
          >
            <DialogClose
              disabled={pending}
              className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold text-slate-800"
            >
              Batal
            </DialogClose>
            <button
              type="submit"
              disabled={pending}
              className="min-h-11 rounded-lg bg-red-700 px-4 font-semibold text-white disabled:bg-slate-400"
            >
              {pending ? "Menghapus…" : "Ya, hapus"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
