import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { randomUUID } from "crypto";
import nodemailer from "nodemailer";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  const { email } = await req.json();  // Admin sends email to invite

  const token = randomUUID();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);  // Expires in 24 hours

  await prisma.invitation.create({
    data: { token, email, expiresAt },
  });

  // Send email
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Pozvánka na registráciu",
    text: `Kliknite na tento link na registráciu: ${process.env.NEXT_PUBLIC_SITE_URL}/auth/register?token=${token}`,
  });

  return NextResponse.json({ message: "Pozvánka odoslaná." });
}