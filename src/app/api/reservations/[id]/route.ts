//delete route

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const reservation = await prisma.reservation.findUnique({
      where: { id: params.id },
      include: { barber: { include: { user: true } } },
    });

    if (!reservation || reservation.userId !== session.user.id) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    const status = (reservation.status || "").toString().toLowerCase();

    if (status === "pending") {
      await prisma.reservation.delete({ where: { id: reservation.id } });
      return NextResponse.json({ ok: true, action: "deleted" });
    }

    if (status === "confirmed") {
      await prisma.reservation.update({
        where: { id: reservation.id },
        data: { status: "CANCELLED" },
      });

      try {
        const toEmail = reservation.barber?.user?.email;
        if (toEmail && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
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
          }).format(new Date(reservation.date));
          const prettyTime = new Intl.DateTimeFormat("sk-SK", {
            hour: "2-digit",
            minute: "2-digit",
          }).format(new Date(reservation.startTime));

          const html = `
            <div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
              <h2>Zrušená rezervácia</h2>
              <p><strong>Dátum:</strong> ${prettyDate}</p>
              <p><strong>Čas:</strong> ${prettyTime}</p>
              <p><strong>Služby:</strong> ${reservation.services.join(", ")}</p>
              <hr />
              <p>Zákazník zrušil potvrdenú rezerváciu.</p>
            </div>
          `;

          await transporter.sendMail({
            from: process.env.EMAIL_USER || process.env.EMAIL_PASS,
            to: toEmail,
            subject: "Brothers Barber – zrušená rezervácia",
            html,
          });
        }
      } catch (mailErr) {
        console.error("Failed to send cancellation email:", mailErr);
      }

      return NextResponse.json({ ok: true, action: "cancelled" });
    }

    // iné stavy -> idempotent
    return NextResponse.json({ ok: true, action: "noop" });
  } catch (err) {
    console.error("DELETE /api/reservations/[id] failed:", err);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}