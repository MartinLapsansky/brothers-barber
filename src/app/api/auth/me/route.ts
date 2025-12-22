import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const user = session.user ?? {};

  return NextResponse.json(
    {
      user: {
        id: (user).id ?? null,
        email: user.email ?? null,
        name: user.name ?? null,
        role: (user).role ?? null,
      },
      expires: session.expires,
    },
    { status: 200 }
  );
}