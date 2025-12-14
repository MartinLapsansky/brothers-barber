"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

export default function AdminInvitationsPage() {
  const { data: session, status } = useSession();
  const role = (session?.user as any)?.role as string | undefined;

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");

  const canInvite = role === "SUPERADMIN" || role === "BARBER";

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const res = await fetch("/api/invitations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data?.message ?? "Nepodarilo sa odoslať pozvánku.");
      return;
    }

    setMessage("Pozvánka odoslaná.");
    setEmail("");
  };

  if (status === "loading") return <p>Načítavam...</p>;

  if (!session?.user) {
    return <p>Musíš byť prihlásený.</p>;
  }

  if (!canInvite) {
    return <p>Nemáš oprávnenie posielať pozvánky.</p>;
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Pozvať zákazníka</h1>

      <form onSubmit={handleInvite} className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">Email zákazníka</label>
          <input
            type="email"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700">{message}</p>}

        <button
          type="submit"
          className="w-full py-2 px-4 bg-[var(--highlight)] text-black font-semibold rounded-md"
        >
          Odoslať pozvánku
        </button>
      </form>
    </div>
  );
}