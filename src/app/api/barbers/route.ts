// src/app/api/barbers/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const barbers = await prisma.barber.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true },
    });
    return NextResponse.json({ barbers });
}