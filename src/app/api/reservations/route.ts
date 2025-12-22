// src/app/api/reservations/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import nodemailer from "nodemailer";

function roundToSlot(date: Date, minutes = 30) {
    const d = new Date(date);
    d.setSeconds(0, 0);
    const ms = minutes * 60 * 1000;
    return new Date(Math.ceil(d.getTime() / ms) * ms);
}

export async function GET(req: NextRequest) {
    // ?barberId=...&date=YYYY-MM-DD
    const { searchParams } = new URL(req.url);
    const barberId = searchParams.get("barberId");
    const dateStr = searchParams.get("date");

    // If no params are provided, return reservations for current user
    if (!barberId && !dateStr) {
        const session = await getServerSession(authOptions);
        if (!session?.user?.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const reservations = await prisma.reservation.findMany({
            where: { userId: session.user.id },
            include: {
                barber: { include: { user: { select: { name: true, email: true } } } },
            },
            orderBy: [{ date: "desc" }, { startTime: "desc" }],
        });

        return NextResponse.json({ reservations });
    }

    if (!barberId || !dateStr) {
        return NextResponse.json({ message: "Missing barberId or date" }, { status: 400 });
    }

    const START_HOUR = 9;
    const END_HOUR = 17;
    const SLOT_MIN = 30;

    const day = new Date(dateStr + "T00:00:00");
    const startOfDay = new Date(day);
    startOfDay.setHours(START_HOUR, 0, 0, 0);
    const endOfDay = new Date(day);
    endOfDay.setHours(END_HOUR, 0, 0, 0);

    // now pre dnešný filter
    const now = new Date();
    const isToday =
        now.getFullYear() === day.getFullYear() &&
        now.getMonth() === day.getMonth() &&
        now.getDate() === day.getDate();

    const reservations = await prisma.reservation.findMany({
        where: {
            barberId,
            date: { gte: startOfDay, lt: endOfDay },
            status: { in: ["pending", "confirmed"] },
        },
        select: { startTime: true, endTime: true },
        orderBy: { startTime: "asc" },
    });

    const slots: { start: string; end: string; available: boolean }[] = [];

    // ak je to dnes, prvý slot musí byť >= current rounded time
    const effectiveStart = new Date(startOfDay);
    if (isToday) {
        const ms = SLOT_MIN * 60 * 1000;
        const roundedNow = new Date(Math.ceil(now.getTime() / ms) * ms);
        if (roundedNow > effectiveStart && roundedNow < endOfDay) {
            effectiveStart.setTime(roundedNow.getTime());
        }
    }

    for (let t = new Date(effectiveStart); t < endOfDay; t = new Date(t.getTime() + SLOT_MIN * 60 * 1000)) {
        const slotStart = new Date(t);
        const slotEnd = new Date(t.getTime() + SLOT_MIN * 60 * 1000);

        const overlaps = reservations.some((r) => {
            const rs = new Date(r.startTime);
            const re = r.endTime ? new Date(r.endTime) : new Date(rs.getTime() + SLOT_MIN * 60 * 1000);
            return rs < slotEnd && re > slotStart;
        });

        slots.push({
            start: slotStart.toISOString(),
            end: slotEnd.toISOString(),
            available: !overlaps,
        });
    }

    return NextResponse.json({ slots });
}




export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { barberId, date, startTime, fullName, services } = body as {
        barberId?: string;
        date?: string;
        startTime?: string;
        fullName?: string;
        services?: string[];
    };

    if (!barberId || !date || !startTime || !fullName || !services?.length) {
        return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    const barber = await prisma.barber.findUnique({
        where: { id: barberId },
        include: { user: { select: { email: true, name: true, id: true } } },
    });
    if (!barber) {
        return NextResponse.json({ message: "Barber not found" }, { status: 404 });
    }
    if (!barber.user?.email) {
        return NextResponse.json({ message: "Barber user has no email" }, { status: 400 });
    }

    const SLOT_MIN = 30;
    const start = roundToSlot(new Date(startTime), SLOT_MIN);
    const end = new Date(start.getTime() + SLOT_MIN * 60 * 1000);
    const day = new Date(date + "T00:00:00");

    // conflict check
    const conflict = await prisma.reservation.findFirst({
        where: {
            barberId,
            date: { gte: new Date(day), lt: new Date(day.getTime() + 24 * 60 * 60 * 1000) },
            status: { in: ["pending", "confirmed"] },
            AND: [
                { startTime: { lt: end } },
                { endTime: { gt: start } },
            ],
        },
    });
    if (conflict) {
        return NextResponse.json({ message: "Time slot not available" }, { status: 409 });
    }

    const created = await prisma.reservation.create({
        data: {
            userId: session.user.id,
            barberId,
            date: new Date(day),
            startTime: start,
            endTime: end,
            services,
            notes: fullName,
            status: "pending",
        },
    });

    // Odoslanie emailu barberovi
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const prettyDate = new Intl.DateTimeFormat("sk-SK", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date(day));
        const prettyTime = new Intl.DateTimeFormat("sk-SK", {
            hour: "2-digit",
            minute: "2-digit",
        }).format(start);

        const html = `
      <div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
        <h2>Nová rezervácia (pending)</h2>
        <p><strong>Barber:</strong> ${barber.name}</p>
        <p><strong>Zákazník:</strong> ${fullName}</p>
        <p><strong>Dátum:</strong> ${prettyDate}</p>
        <p><strong>Čas:</strong> ${prettyTime}</p>
        <p><strong>Služby:</strong> ${services.join(", ")}</p>
        <hr />
        <p>Prosím potvrď/odmietni rezerváciu vo svojom účte.</p>
      </div>
    `;

        await transporter.sendMail({
            from: process.env.EMAIL_USER || process.env.EMAIL_PASS,
            to: barber.user.email,
            subject: "Brothers Barber – nová rezervácia",
            html,
        });
    } catch (e) {
        // nezablokuj vytvorenie rezervácie, len zaloguj
        console.error("Failed to send barber notification email:", e);
    }

    return NextResponse.json({ reservation: created });
}



