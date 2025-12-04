// src/app/reservation/page.tsx
"use client";

import { useState } from "react";

export default function ReservationPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Tu pridaj logiku pre prihlásenie, napr. volanie API
        console.log("Prihlásenie s:", email, password);
        // Presmeruj na dashboard po úspešnom logine, napr. pomocou useRouter()
    };

    return (
        <div className="min-h-screen flex items-center justify-center  w-1/3 mx-auto">
            <div className="bg-white p-8 rounded-lg shadow-md w-500">
                <h1 className="text-3xl font-bold mb-6 text-center">Prihlásenie do rezervačného systému</h1>
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--highlight)]"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">Heslo</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--highlight)]"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 px-4 bg-[var(--highlight)] text-black font-semibold rounded-md hover:bg-[#b8925f] transition-colors"
                    >
                        Prihlásiť sa
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-gray-600">
                    Nemáš účet? <a href="/register" className="text-[var(--highlight)] hover:underline">Zastav sa pre údaje prvýkrát u nás osobne :)</a>
                </p>
            </div>
        </div>
    );
}