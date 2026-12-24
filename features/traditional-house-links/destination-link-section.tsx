import Link from "next/link";

import { linkDestination, unlinkDestination } from "./actions";
import type { DestinationLinkData, LinkDestination } from "./data";

const MESSAGES: Record<string, string> = {
  linked: "Destinasi terhubung. Status tayang kedua halaman tidak berubah.",
  unlinked: "Hubungan dilepas. Data asli kedua entri tetap seperti semula.",
  empty: "Pilih destinasi terlebih dahulu.",
  taken: "Destinasi atau Rumah Adat ini sudah terhubung.",
  failed: "Hubungan belum dapat disimpan. Silakan coba lagi.",
};

const STATUS_LABELS = {
  draft: "Draf",
  published: "Diterbitkan",
  archived: "Diarsipkan",
} as const;

const buttonClasses =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";

type HouseLocation = Readonly<{
  name: string;
  latitude: number | null;
  longitude: number | null;
  google_maps_url: string | null;
}>;

function point({ latitude, longitude }: HouseLocation) {
  return latitude === null || longitude === null
    ? null
    : `${latitude}, ${longitude}`;
}

function Comparison({
  house,
  destination,
}: {
  house: HouseLocation;
  destination: LinkDestination;
}) {
  const rows = [
    ["Nama lokasi", house.name, destination.name],
    ["Koordinat", point(house), point(destination)],
    ["Google Maps", house.google_maps_url, destination.google_maps_url],
  ] as const;

  return (
    <div className="mt-5 overflow-x-auto">
      <table className="w-full min-w-xl border-collapse text-left text-sm">
        <caption className="mb-2 text-left font-semibold text-slate-900">
          Yang akan dipakai bila dihubungkan dengan {destination.name}
        </caption>
        <thead>
          <tr className="border-b border-slate-300">
            <th scope="col" className="py-2 pr-4">
              Data
            </th>
            <th scope="col" className="py-2 pr-4">
              Rumah Adat sekarang
            </th>
            <th scope="col" className="py-2">
              Akan dipakai (Destinasi)
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, before, after]) => (
            <tr key={label} className="border-b border-slate-200 align-top">
              <th scope="row" className="py-2 pr-4 font-semibold">
                {label}
                {before !== after ? (
                  <span className="block text-amber-800">Berbeda</span>
                ) : null}
              </th>
              <td className="py-2 pr-4 break-all">{before ?? "Kosong"}</td>
              <td className="py-2 break-all">{after ?? "Kosong"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DestinationLinkSection({
  houseId,
  house,
  data,
  status,
  candidate,
}: {
  houseId: string;
  house: HouseLocation;
  data: DestinationLinkData | null;
  status?: string | string[];
  candidate?: string | string[];
}) {
  const message = typeof status === "string" ? MESSAGES[status] : undefined;
  const chosen = data?.options.find(({ id }) => id === candidate);
  const hasOwnPoint = point(house) !== null;

  return (
    <section
      aria-labelledby="destination-link-title"
      className="mt-10 border-t border-slate-200 pt-8"
    >
      <h2
        id="destination-link-title"
        className="text-2xl font-bold tracking-tight text-slate-950"
      >
        Hubungkan ke destinasi
      </h2>
      <p className="mt-3 max-w-3xl leading-7 text-slate-600">
        Untuk tempat yang sama. Selama Destinasi tayang, halaman Rumah Adat dan
        peta membaca nama, koordinat, dan Maps dari Destinasi. Ringkasan,
        deskripsi, foto, materi budaya, terjemahan, dan status tetap milik
        masing-masing. Data lama Rumah Adat tidak ditimpa.
      </p>

      {message ? (
        <p role="status" className="mt-4 text-sm font-semibold text-slate-900">
          {message}
        </p>
      ) : null}
      {status === "unlinked" && !hasOwnPoint ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-amber-900">
          Rumah Adat ini belum punya koordinat, jadi tidak tampil di peta. Isi
          koordinatnya di formulir bila perlu.
        </p>
      ) : null}

      {!data ? (
        <p role="alert" className="mt-4 text-sm text-red-700">
          Data hubungan belum dapat dimuat.
        </p>
      ) : data.current ? (
        <form
          action={unlinkDestination.bind(null, houseId)}
          className="mt-5 flex flex-wrap items-center gap-4"
        >
          <p>
            Terhubung dengan{" "}
            <Link
              href={`/admin/destinasi/${data.current.id}/edit`}
              className="font-semibold text-emerald-800 underline"
            >
              {data.current.name}
            </Link>{" "}
            ({STATUS_LABELS[data.current.status]})
          </p>
          {hasOwnPoint ? null : (
            <p
              id="unlink-warning"
              role="note"
              className="w-full rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950"
            >
              <strong>Peringatan:</strong> Rumah Adat ini tidak punya koordinat
              sendiri. Jika hubungan dilepas, Rumah Adat hilang dari peta sampai
              koordinatnya diisi di formulir ini.
            </p>
          )}
          <button
            type="submit"
            aria-describedby={hasOwnPoint ? undefined : "unlink-warning"}
            className={buttonClasses}
          >
            Lepas hubungan
          </button>
        </form>
      ) : (
        <>
          {/* A plain GET: choosing only shows the comparison, saving is separate. */}
          <form
            method="get"
            action="#destination-link-title"
            className="mt-5 flex flex-wrap items-end gap-4"
          >
            <div>
              <label
                htmlFor="candidate"
                className="block text-sm font-semibold text-slate-800"
              >
                Destinasi
              </label>
              <select
                id="candidate"
                name="candidate"
                required
                defaultValue={chosen?.id ?? ""}
                key={chosen?.id ?? ""}
                className="mt-2 block min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-950"
              >
                <option value="">Pilih destinasi</option>
                {data.options.map(({ id, name, status }) => (
                  <option key={id} value={id}>
                    {name} ({STATUS_LABELS[status]})
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className={buttonClasses}>
              Bandingkan
            </button>
          </form>

          {chosen ? (
            <form action={linkDestination.bind(null, houseId)}>
              <Comparison house={house} destination={chosen} />
              {chosen.status !== "published" ? (
                <p className="mt-3 text-sm text-slate-600">
                  Destinasi ini belum tayang, jadi halaman publik Rumah Adat
                  masih memakai datanya sendiri sampai Destinasi diterbitkan.
                </p>
              ) : null}
              <input type="hidden" name="destination_id" value={chosen.id} />
              <button type="submit" className={`mt-4 ${buttonClasses}`}>
                Simpan hubungan
              </button>
            </form>
          ) : null}
        </>
      )}
    </section>
  );
}
