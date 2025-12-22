"use client";

import React from "react";
import { useRouter } from "next/navigation";

type Reservation = {
    id: string;
    date: string;
    startTime: string;
    endTime: string | null;
    status: string;
    services: string[];
    barber?: {
        name: string;
        user?: { name?: string | null; email?: string | null } | null;
    } | null;
};

export default function Page() {
  const [data, setData] = React.useState<Reservation[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [busyId, setBusyId] = React.useState<string | null>(null);


    const router = useRouter();

    const load = React.useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/reservations", { cache: "no-store" });
            if (!res.ok) {
                const j = await res.json().catch(() => ({}));
                throw new Error(j?.message || "Nepodarilo sa načítať rezervácie");
            }
            const j = await res.json();
            setData(j.reservations || []);
        } catch (e: any) {
            setError(e.message || "Chyba");
        } finally {
            setLoading(false);
        }
    }, []);

    React.useEffect(() => {
        load();
    }, [load]);

    const cancelReservation = async (id: string) => {
        if (!confirm("Naozaj chcete zrušiť túto rezerváciu?")) return;
        setBusyId(id);
        try {
            const res = await fetch(`/api/reservations/${id}`, { method: "DELETE" });
            if (!res.ok) {
                const j = await res.json().catch(() => ({}));
                throw new Error(j?.message || "Zrušenie zlyhalo");
            }
            // reload list
            await load();
        } catch (e: any) {
            alert(e.message || "Zrušenie zlyhalo");
        } finally {
            setBusyId(null);
        }
    };



  return (
    <div className="flex flex-col p-4 space-y-3 mt-45 justify-center items-center">
      <div className="flex items-center flex-col">
          <button
              onClick={() => router.push('/customer')}
              className="rounded-md bg-gray-100 hover:bg-gray-200 px-3 py-1.5 text-2xl font-medium"
          >
              Späť
          </button>
        <h2 className="text-xl font-semibold">Moje rezervácie</h2>

      </div>
      {loading && <div>Načítavam…</div>}
      {error && <div className="text-red-600">{error}</div>}
      {!loading && !error && (!data || data.length === 0) && (
        <div>Nemáte žiadne rezervácie.</div>
      )}
      {!loading && !error && data && data.length > 0 && (
        <ul className="divide-y divide-gray-200">
          {data.map((r) => {
            const d = new Date(r.date);
            const s = new Date(r.startTime);
            const e = r.endTime ? new Date(r.endTime) : null;

            const dateStr = new Intl.DateTimeFormat("sk-SK", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            }).format(d);

            const timeStr =
              new Intl.DateTimeFormat("sk-SK", {
                hour: "2-digit",
                minute: "2-digit",
              }).format(s) +
              (e
                ? " – " +
                  new Intl.DateTimeFormat("sk-SK", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }).format(e)
                : "");

              const canCancel = r.status === "pending" || r.status === "confirmed";


              return (
              <li
                key={r.id}
                className="bg-gray-800 p-4 rounded-2xl  py-3 flex flex-col sm:flex-row sm:items-center sm: gap-2"
              >
                <div className="flex flex-col mr-20 text-white">
                  <div className="font-medium text-2xl">
                    {dateStr} • {timeStr}
                  </div>
                  <div className="text-2xl text-white">
                    Služby: {r.services.join(", ")}
                  </div>
                  <div className="text-2xl text-white">
                    Barber: {r.barber?.name || r.barber?.user?.name || "—"}
                  </div>
                </div>
                <span
                  className={
                    "inline-flex items-center rounded-full px-3 py-1 text-2xl font-semibold " +
                    (r.status === "confirmed"
                      ? "bg-green-100 text-green-800"
                      : r.status === "pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-gray-100 text-gray-800")
                  }
                >
                  {r.status}
                </span>
                  {canCancel && (
                      <button
                          disabled={busyId === r.id}
                          onClick={() => cancelReservation(r.id)}
                          className="rounded-md bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 px-3 py-1.5 text-2xl font-medium"
                      >
                          {busyId === r.id ? "Ruším…" : "Zrušiť"}
                      </button>
                  )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}