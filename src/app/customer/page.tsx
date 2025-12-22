"use client"

import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { LogoutButton } from "@/components/LogoutButton";
import Link from "next/link";
import Image from "next/image";
import photoJergi from "@/app/assets/photo-jergi.jpeg";
import photoErik from "@/app/assets/photo-erik.jpg";
import {useState, useEffect} from "react";

type Barber = {
    id: string;
    name: "Jergi" | "Erik" | string;
    photo: string;
};

function pickPhotoByName(name: string) {
    const n = name.toLowerCase();
    if (n.includes("jergi")) return photoJergi;
    if (n.includes("erik")) return photoErik;
}

type Slot = { start: string; end: string; available: boolean };

const SERVICES = [
    { name: "Pánsky strih", price: "16€", description: "Strih strojcekom a holenie, fade, umytie hlavy, styling" },
    { name: "Junior strih", price: "12€", description: "Strih do 12 rokov (strojcekom, nožnicami, fade, umytie hlavy, styling)" },
    { name: "Úprava brady", price: "10€", description: "Úprava brady (brada, úprava nosa, úprava obočia, depilácia)" },
    { name: "Senior strih", price: "13€", description: "Klasický pánsky strih s nožnicami" },
    { name: "Brada - Vlasy", price: "23€", description: "Úprava brady (strojcekom, nožnicami a britvou), fade, úprava vlasov, depilácia, styling" },
    { name: "Farbenie vlasov", price: "15€", description: "Farbenie vlasov, strihanie vlasov, umývanie, depilácia" },
    { name: "Farbenie brady", price: "15€", description: "Farbenie brady (brada, úprava brady, depilácia)" },
    { name: "Barber Combo", price: "28€", description: "Strihanie vlasov, úprava brady, depilácia, umývanie vlasov a brady, styling" },
];


export default function  CustomerPage() {

    const [barbers, setBarbers] = useState<Barber[]>([]);
    const [barberId, setBarberId] = useState<string>("");
    const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
    const [slots, setSlots] = useState<Slot[]>([]);
    const [selectedStartISO, setSelectedStartISO] = useState<string>("");
    const [fullName, setFullName] = useState("");
    const [selectedServices, setSelectedServices] = useState<string[]>([]);
    const [loadingBarbers, setLoadingBarbers] = useState(false);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        async function loadBarbers() {
            setLoadingBarbers(true);
            setError("");
            try {
                const res = await fetch("/api/barbers", { cache: "no-store" });
                if (!res.ok) throw new Error("Nepodarilo sa načítať barberov");
                const data = await res.json();
                const mapped: Barber[] = (data?.barbers ?? [] as Barber[]).map((b) => ({
                    id: b.id,
                    name: b.name,
                    photo: pickPhotoByName(b.name),
                }));
                if (active) {
                    setBarbers(mapped);
                    // predvyber prvého barbera
                    if (mapped.length && !barberId) setBarberId(mapped[0].id);
                }
            } catch (e) {
                if (active) setError(e instanceof Error ? e.message : "Chyba pri načítaní barberov");
            } finally {
                if (active) setLoadingBarbers(false);
            }
        }
        loadBarbers();
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;
        async function loadSlots() {
            setSlots([]);
            setSelectedStartISO("");
            setError("");
            if (!barberId || !date) return;
            setLoadingSlots(true);
            try {
                const res = await fetch(`/api/reservations?barberId=${encodeURIComponent(barberId)}&date=${encodeURIComponent(date)}`, {
                    cache: "no-store",
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data?.message || "Chyba pri načítaní termínov");
                if (active) setSlots((data.slots ?? []) as Slot[]);
            } catch (e) {
                if (active) setError(e instanceof Error ? e.message : "Chyba pri načítaní termínov");
            } finally {
                if (active) setLoadingSlots(false);
            }
        }
        loadSlots();
        return () => {
            active = false;
        };
    }, [barberId, date]);

    const toggleService = (name: string) => {
        setSelectedServices((prev) => (prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]));
    };

    const createReservation = async () => {
        setError("");
        if (!barberId) return setError("Vyber barbera");
        if (!date) return setError("Vyber dátum");
        if (!selectedStartISO) return setError("Vyber termín");
        if (!fullName.trim()) return setError("Zadaj celé meno");
        if (!selectedServices.length) return setError("Vyber aspoň jednu službu");

        try {
            const res = await fetch("/api/reservations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    barberId,
                    date,
                    startTime: selectedStartISO,
                    fullName,
                    services: selectedServices,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.message || "Rezerváciu sa nepodarilo vytvoriť");
            alert("Rezervácia vytvorená. Stav: pending. Po potvrdení barberom bude potvrdená.");
            // reset minimal
            setSelectedStartISO("");
            setSelectedServices([]);
            setFullName("");
        } catch (e) {
            setError(e instanceof Error ? e.message : "Chyba pri vytváraní rezervácie");
        }
    };


    return (
        <div className="max-w-4xl mx-auto py-8 space-y-8 mt-40">
            <div className="flex items-center justify-between">
                <Link
                    href="/myreservations"
                    className="rounded-md bg-black text-white hover:bg-gray-800 px-4 py-2 text-4xl font-medium"
                >
                    Moje rezervácie
                </Link>
            </div>

            <h1 className="text-3xl font-bold text-center">Vytvor rezerváciu</h1>

            {/* Výber barbera */}
            <section className="space-y-3">
                <p className="text-xl font-semibold">Vyber barbera</p>
                {loadingBarbers ? (
                    <div>Načítavam barberov...</div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {barbers.map((b) => (
                            <button
                                key={b.id}
                                onClick={() => setBarberId(b.id)}
                                className={`border rounded p-3 text-left hover:shadow transition ${
                                    barberId === b.id ? "ring-2 ring-[var(--highlight)]" : ""
                                }`}
                            >
                                <div className="relative w-full h-40">
                                    <Image src={b.photo} alt={b.name} fill className="object-cover rounded" />
                                </div>
                                <div className="mt-2 font-medium">{b.name}</div>
                            </button>
                        ))}
                        {!barbers.length && <div>Žiadni barberi.</div>}
                    </div>
                )}
            </section>

            {/* Dátum */}
            <section className="space-y-2">
                <p className="text-xl font-semibold">Dátum</p>
                <input
                    type="date"
                    value={date}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setDate(e.target.value)}
                    className="border rounded px-3 py-2"
                />
            </section>

            {/* Termíny */}
            <section className="space-y-2">
                <p className="text-xl font-semibold">Dostupné termíny</p>
                {loadingSlots ? (
                    <div>Načítavam...</div>
                ) : (
                    <div className="flex flex-wrap gap-2">
                        {slots
                            .filter((s) => s.available)
                            .map((s) => {
                                const label = new Date(s.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                                return (
                                    <button
                                        key={s.start}
                                        onClick={() => setSelectedStartISO(s.start)}
                                        className={`px-3 py-2 border rounded ${
                                            selectedStartISO === s.start ? "bg-[var(--highlight)] text-black" : "bg-white"
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        {!loadingSlots && slots.filter((s) => s.available).length === 0 && <div>Žiadne voľné termíny.</div>}
                    </div>
                )}
            </section>

            {/* Celé meno */}
            <section className="space-y-2">
                <p className="text-xl font-semibold">Meno</p>
                <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Meno a priezvisko"
                    className="border rounded px-3 py-2 w-full"
                />
            </section>

            {/* Služby */}
            <section className="space-y-4">
                <p className="text-xl font-semibold">Služba</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {SERVICES.map((s) => (
                        <label key={s.name} className="border rounded p-3 flex gap-3 items-start">
                            <input
                                type="checkbox"
                                checked={selectedServices.includes(s.name)}
                                onChange={() => toggleService(s.name)}
                                className="mt-1"
                            />
                            <div>
                                <div className="font-semibold">
                                    {s.name} <span className="text-sm text-gray-500">({s.price})</span>
                                </div>
                                <div className="text-sm text-gray-600">{s.description}</div>
                            </div>
                        </label>
                    ))}
                </div>
            </section>

            {error && <div className="text-red-600">{error}</div>}

            <div className="flex flex-col justify-center items-center w-full">
                <button
                    onClick={createReservation}
                    className="flex justify-center w-80 px-4 py-2 bg-[var(--highlight)] text-black rounded font-semibold"
                >
                    Vytvoriť rezerváciu
                </button>
            </div>
        </div>
    );



  // const session = getServerSession(authOptions);
  //
  // if (!session?.user?.id) {
  //   redirect("/auth/signin?callbackUrl=%2Fcustomer");
  // }

  // return (
  //   <div className="p-6 mt-50 max-w-2xl mx-auto space-y-4">
  //     <div className="flex items-center justify-between">
  //       <h1 className="text-2xl font-bold">Customer stránka</h1>
  //       <LogoutButton callbackUrl="/auth/signin" />
  //     </div>
  //
  //     <div className="rounded border p-4 bg-white">
  //       <p className="text-sm text-gray-600">Prihlásený ako:</p>
  //       <p>
  //         <strong>Email:</strong> {session.user.email}
  //       </p>
  //       <p>
  //         <strong>Rola:</strong> {String(session.user.role)}
  //       </p>
  //     </div>
  //
  //     <Link className="underline text-sm" href="/">
  //       Späť domov
  //     </Link>
  //   </div>
  // );
}
