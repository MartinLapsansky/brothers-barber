"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

export default function Register() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function validate() {
      setError("");

      if (!token) {
        setError("Chýba pozývací token.");
        return;
      }

      const res = await fetch(`/api/auth/register?token=${encodeURIComponent(token)}`);
      const data = await res.json();

      if (!res.ok || !data?.valid) {
        setError(data?.message ?? "Token je neplatný alebo expirovaný.");
        return;
      }

      setEmail(data.email);
    }

    validate();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Chýba pozývací token.");
      return;
    }

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password, name }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data?.message ?? "Chyba pri registrácii.");
      return;
    }

    router.push("/auth/signin");
  };

  return (
    <form onSubmit={handleSubmit}>
      <p>Email: {email || "..."}</p>

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Meno (voliteľné)"
      />

      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Heslo"
        required
      />

      <button type="submit" disabled={!email}>
        Registrovať sa
      </button>

      {error && <p>{error}</p>}
    </form>
  );
}