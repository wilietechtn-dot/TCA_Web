import { NextResponse } from "next/server";
import crypto from "crypto";

function signToken(payload: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export async function POST(request: Request) {
  try {
    const { email, password, rememberMe } = await request.json();

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!adminEmail || !adminPassword || !secret) {
      return NextResponse.json(
        { message: "Configuration de connexion admin manquante sur le serveur." },
        { status: 500 }
      );
    }

    const normalizedEmail = String(email ?? "").trim().toLowerCase();
    const rawPassword = String(password ?? "");

    const emailMatch =
      normalizedEmail.length === adminEmail.length &&
      crypto.timingSafeEqual(
        Buffer.from(normalizedEmail),
        Buffer.from(adminEmail)
      );

    const passwordMatch =
      rawPassword.length === adminPassword.length &&
      crypto.timingSafeEqual(
        Buffer.from(rawPassword),
        Buffer.from(adminPassword)
      );

    if (!emailMatch || !passwordMatch) {
      return NextResponse.json(
        { message: "Adresse e-mail ou mot de passe incorrect." },
        { status: 401 }
      );
    }

    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12; // 30 jours ou 12 heures
    const exp = Date.now() + maxAge * 1000;
    const payload = Buffer.from(
      JSON.stringify({ email: adminEmail, role: "admin", exp })
    ).toString("base64url");
    const signature = signToken(payload, secret);
    const token = `${payload}.${signature}`;

    const response = NextResponse.json({ success: true });
    response.cookies.set("tca_admin_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });

    return response;
  } catch {
    return NextResponse.json(
      { message: "Erreur serveur lors de la connexion." },
      { status: 500 }
    );
  }
}