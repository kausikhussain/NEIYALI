import { NextRequest, NextResponse } from "next/server";
import { validateDomesticPincodeFormat } from "@/lib/shipping/pincode";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText } from "@/lib/security/validate";

const srEmail = (process.env.SHIPROCKET_EMAIL || "").trim();
const srPassword = (process.env.SHIPROCKET_PASSWORD || "").trim();
const isShiprocketConfigured = Boolean(srEmail && srPassword);

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`shipping:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: { pincode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const pin = cleanText(body.pincode, 12);
  const base = validateDomesticPincodeFormat(pin);

  if (!base.valid) {
    return NextResponse.json(base, { status: 400 });
  }

  if (!isShiprocketConfigured) {
    return NextResponse.json(base, { status: 200 });
  }

  try {
    const authRes = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: srEmail, password: srPassword }),
      cache: "no-store",
    });

    if (!authRes.ok) {
      return NextResponse.json(base, { status: 200 });
    }
    const { token } = (await authRes.json()) as { token?: string };
    if (!token) {
      return NextResponse.json(base, { status: 200 });
    }

    const pickupPin = process.env.SHIPROCKET_PICKUP_PINCODE || "600001";
    const svcRes = await fetch(
      `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickupPin}&delivery_postcode=${base.pincode}&cod=0&weight=1.0`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    if (!svcRes.ok) {
      return NextResponse.json(base, { status: 200 });
    }
    const svc = await svcRes.json();
    const couriers = svc?.data?.available_courier_companies ?? [];
    const serviceable = couriers.length > 0;
    const fastest = couriers[0];

    return NextResponse.json({
      valid: true,
      pincode: base.pincode,
      carrierChecked: true,
      serviceable,
      estimatedDays: fastest?.etd ? `Estimated carrier window: ${fastest.etd}` : null,
      codAvailable: couriers.some((c: { cod?: number }) => Number(c.cod) === 1),
      message: serviceable
        ? `Courier serviceability verified for PIN ${base.pincode}.`
        : `PIN ${base.pincode} returned no automated courier quote; contact concierge for manual arrangement.`,
    });
  } catch {
    return NextResponse.json(base, { status: 200 });
  }
}
