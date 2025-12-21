"use client";

import { signOut } from "next-auth/react";

export function LogoutButton({ callbackUrl = "/auth/signin" }: { callbackUrl?: string }) {
  return (
    <button
      onClick={() => signOut({ callbackUrl })}
      className="px-4 py-2 rounded border font-semibold"
      type="button"
    >
      Odhlásiť sa
    </button>
  );
}