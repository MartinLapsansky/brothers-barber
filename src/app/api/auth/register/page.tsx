"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { signIn } from "next-auth/react";

const prisma = new PrismaClient();  // Note: In production, use a singleton or API route for DB access

export default function Register() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    useEffect(() => {
        async function validateToken() {
            if (!token) {
                setError("Neplatný alebo chýbajúci pozývací token.");
                return;
            }
            const invitation = await prisma.invitation.findUnique({ where: { token } });
            if (!invitation || invitation.used || invitation.expiresAt < new Date()) {
                setError("Tento pozývací link je neplatný alebo expirovaný.");
            }
        }
        validateToken();
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;

        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const user = await prisma.user.create({
                data: { email, password: hashedPassword },
            });

            await prisma.invitation.update({
                where: { token },
                data: { used: true },
            });

            await signIn("credentials", { email, password, redirect: false });
            router.push("/reservation");  // Redirect to reservations after registration
        } catch (err) {
            setError("Chyba pri registrácii. Skúste to znova.");
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Heslo" required />
            <button type="submit">Registrovať sa</button>
            {error && <p>{error}</p>}
        </form>
    );
}