"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

import {
  MEDIA_FILE_TOO_LARGE_MESSAGE,
  MEDIA_MAX_FILE_SIZE,
} from "./file-validation";
import type {
  MediaActionState,
  MediaImageRecord,
  MediaParentOption,
} from "./model";
import { MEDIA_ENTITY_LABELS } from "./model";

type Props = {
  action: (
    state: MediaActionState,
    formData: FormData,
  ) => Promise<MediaActionState>;
  initialState: MediaActionState;
  mode: "create" | "update";
  parent: MediaParentOption;
  record?: MediaImageRecord;
};

const inputClasses =
  "mt-2 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";

// The form remounts after every server response, which empties the browser's
// file input. Keeping the preview in here resets it together with the input.
function MediaFileInput({
  required,
  savedPreviewUrl,
  error,
  wasCleared,
  onPick,
}: {
  required: boolean;
  savedPreviewUrl: string | null;
  error?: string;
  wasCleared: boolean;
  onPick: () => void;
}) {
  const [pickedUrl, setPickedUrl] = useState<string | null>(null);
  const [isTooLarge, setIsTooLarge] = useState(false);
  const previewUrl = pickedUrl ?? savedPreviewUrl;
  const message = isTooLarge ? MEDIA_FILE_TOO_LARGE_MESSAGE : error;

  useEffect(
    () => () => {
      if (pickedUrl) URL.revokeObjectURL(pickedUrl);
    },
    [pickedUrl],
  );

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const tooLarge = Boolean(file && file.size > MEDIA_MAX_FILE_SIZE);
    // A custom validity message also stops the browser from submitting.
    event.target.setCustomValidity(
      tooLarge ? MEDIA_FILE_TOO_LARGE_MESSAGE : "",
    );
    setIsTooLarge(tooLarge);
    setPickedUrl(file && !tooLarge ? URL.createObjectURL(file) : null);
    if (file) onPick();
  }

  return (
    <>
      <input
        id="file"
        name="file"
        type="file"
        required={required}
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        aria-invalid={Boolean(message)}
        aria-describedby={message ? "file-error" : "file-help"}
        className={`${inputClasses} file:mr-4 file:rounded-md file:border-0 file:bg-emerald-100 file:px-3 file:py-2 file:font-semibold file:text-emerald-900`}
      />
      <p id="file-help" className="mt-2 text-sm text-slate-600">
        JPEG, PNG, atau WebP; maksimal 4 MiB. Gambar otomatis disesuaikan
        orientasinya, diperkecil maksimal 1920 piksel, dan disimpan sebagai
        WebP.
      </p>
      {message ? (
        <p id="file-error" role="alert" className="mt-2 text-sm text-red-700">
          {message}
        </p>
      ) : null}
      {wasCleared && !pickedUrl && !isTooLarge ? (
        <p role="status" className="mt-2 text-sm font-semibold text-amber-800">
          Pilihan berkas dikosongkan setelah formulir dikirim. Pilih ulang
          berkas bila gambar masih perlu diunggah.
        </p>
      ) : null}
      {previewUrl ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
          {/* Signed and local object URLs are intentionally rendered without Next image optimization. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={
              pickedUrl
                ? "Pratinjau gambar yang dipilih"
                : "Gambar yang tersimpan saat ini"
            }
            className="max-h-64 w-full rounded-lg object-contain"
          />
        </div>
      ) : null}
    </>
  );
}

export function MediaForm({
  action,
  initialState,
  mode,
  parent,
  record,
}: Props) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [hasPickedFile, setHasPickedFile] = useState(false);

  const describedBy = (field: keyof MediaActionState["values"]) =>
    state.fieldErrors[field] ? `${field}-error` : undefined;

  return (
    <form key={state.revision} action={formAction} className="mt-8 space-y-7">
      {state.message ? (
        <div
          role="alert"
          className={`rounded-xl border px-4 py-3 text-sm ${state.kind === "idle" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900"}`}
        >
          {state.message}
        </div>
      ) : null}
      {state.formErrors.length ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <p className="font-semibold">Periksa formulir berikut:</p>
          <ul className="mt-2 list-disc pl-5">
            {state.formErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset disabled={isPending} className="space-y-6 disabled:opacity-70">
        <legend className="text-xl font-bold">Kepemilikan media</legend>
        <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
          Media ini dimiliki oleh {MEDIA_ENTITY_LABELS[parent.entityType]}:{" "}
          <span className="font-semibold">{parent.label}</span>. Kepemilikan
          ditetapkan oleh server dan tidak dapat dipindahkan dari formulir.
        </p>
      </fieldset>

      <fieldset
        disabled={isPending}
        className="space-y-6 border-t border-slate-200 pt-7 disabled:opacity-70"
      >
        <legend className="text-xl font-bold">Berkas dan metadata</legend>
        <div>
          <label htmlFor="file" className="font-semibold text-slate-800">
            {mode === "create" ? "Berkas gambar" : "Ganti berkas gambar"}
            {mode === "create" ? (
              <span className="text-red-700"> *</span>
            ) : null}
          </label>
          <MediaFileInput
            required={mode === "create"}
            savedPreviewUrl={record?.previewUrl ?? null}
            error={state.fieldErrors.file}
            wasCleared={hasPickedFile && state.revision > 0}
            onPick={() => setHasPickedFile(true)}
          />
        </div>
        <div>
          <label htmlFor="alt_text" className="font-semibold text-slate-800">
            Teks alternatif <span className="text-red-700">*</span>
          </label>
          <input
            id="alt_text"
            name="alt_text"
            required
            pattern=".*\S.*"
            title="Isi dengan teks, bukan hanya spasi."
            defaultValue={state.values.alt_text}
            className={inputClasses}
            aria-invalid={Boolean(state.fieldErrors.alt_text)}
            aria-describedby={describedBy("alt_text") ?? "alt-help"}
          />
          <p id="alt-help" className="mt-2 text-sm text-slate-600">
            Jelaskan isi gambar secara singkat untuk pengguna pembaca layar.
          </p>
          {state.fieldErrors.alt_text ? (
            <p id="alt_text-error" className="mt-2 text-sm text-red-700">
              {state.fieldErrors.alt_text}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="caption" className="font-semibold text-slate-800">
            Keterangan
          </label>
          <textarea
            id="caption"
            name="caption"
            rows={3}
            defaultValue={state.values.caption}
            className={inputClasses}
            aria-invalid={Boolean(state.fieldErrors.caption)}
            aria-describedby={describedBy("caption")}
          />
          {state.fieldErrors.caption ? (
            <p id="caption-error" className="mt-2 text-sm text-red-700">
              {state.fieldErrors.caption}
            </p>
          ) : null}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="display_order"
              className="font-semibold text-slate-800"
            >
              Urutan tampilan <span className="text-red-700">*</span>
            </label>
            <input
              id="display_order"
              name="display_order"
              type="number"
              min={0}
              max={9}
              step={1}
              required
              defaultValue={state.values.display_order}
              className={inputClasses}
              aria-invalid={Boolean(state.fieldErrors.display_order)}
              aria-describedby={describedBy("display_order")}
            />
            {state.fieldErrors.display_order ? (
              <p id="display_order-error" className="mt-2 text-sm text-red-700">
                {state.fieldErrors.display_order}
              </p>
            ) : null}
          </div>
          <label className="mt-8 flex min-h-11 items-center gap-3 rounded-xl border border-slate-300 px-4 py-3">
            <input
              type="checkbox"
              name="is_primary"
              defaultChecked={state.values.is_primary}
              className="size-4 rounded border-slate-400 text-emerald-700 focus:ring-3 focus:ring-emerald-200"
            />
            <span>
              <span className="block font-semibold">Jadikan gambar utama</span>
              <span className="block text-sm text-slate-600">
                Gambar pertama selalu menjadi gambar utama.
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-between">
        <Link
          href="/admin/media"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-5 font-semibold text-slate-800"
        >
          Kembali
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-700 px-5 font-semibold text-white disabled:cursor-wait disabled:bg-slate-400"
        >
          {isPending
            ? "Menyimpan…"
            : mode === "create"
              ? "Unggah media"
              : "Simpan perubahan"}
        </button>
      </div>
    </form>
  );
}
