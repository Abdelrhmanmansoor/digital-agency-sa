import { NextRequest, NextResponse } from "next/server";
import { messagesDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // Rate limit: 5 submissions per IP per 10 minutes
  const ip = getClientIp(req);
  const rl = await rateLimit(`contact:${ip}`, 5, 600);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  try {
    const body = await req.json();
    const { name, email, phone, subject, message } = body;

    if (!name || !message || (!email && !phone)) {
      return NextResponse.json({ error: "Name, message and a phone or email are required" }, { status: 400 });
    }

    // Length limits to prevent large payload injection
    if (name.length > 100 || (email ?? "").length > 200 || String(phone ?? "").length > 40 || message.length > 5000) {
      return NextResponse.json({ error: "Input too long" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    const { message: savedMessage, stored } = await messagesDB.create({ name, email, phone, subject, message });

    /* The store can be unavailable (no Upstash, and the KV allowance for the day
       spent). Answering "received" then loses the lead silently, so say plainly
       that it failed and give the visitor a way through. */
    if (!stored) {
      return NextResponse.json(
        {
          error: "We could not save your message. Please send it on WhatsApp instead.",
          whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? null,
        },
        { status: 503 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Message received! We will contact you soon.",
      id: savedMessage.id,
    });
  } catch {
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}

// Protected: admin only
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  let messages = await messagesDB.getAll();
  if (status) {
    messages = messages.filter((m) => m.status === status);
  }
  return NextResponse.json(messages);
}
