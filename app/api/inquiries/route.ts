import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { cleanText, isAllowedOrigin, isValidEmail, isValidPhone, NO_STORE_HEADERS } from "@/lib/security/validate";

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req.headers.get("origin"), req.headers.get("host"), process.env.NEXT_PUBLIC_SITE_URL)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`inquiry:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds), ...NO_STORE_HEADERS } }
    );
  }

  let body: {
    type?: "newsletter" | "newsletter_unsubscribe" | "contact" | "consultation" | "order_inquiry";
    name?: string;
    email?: string;
    phone?: string;
    subject?: string;
    message?: string;
    preferredDate?: string;
    preferredSlot?: string;
    itemsSummary?: string;
    websiteHp?: string; // Honeypot spam trap
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request JSON." }, { status: 400 });
  }

  // Reject automated spam bot payloads cleanly without calling external mail APIs
  if (typeof body.websiteHp === "string" && body.websiteHp.trim().length > 0) {
    return NextResponse.json({ error: "Submission rejected by spam protection." }, { status: 400 });
  }

  const type = body.type || "contact";
  const email = cleanText(body.email, 254).toLowerCase();
  const name = cleanText(body.name, 100);
  const phone = cleanText(body.phone, 24);
  const subject = cleanText(body.subject, 140);
  const message = cleanText(body.message, 1500);

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
  }

  const isNewsletterOp = type === "newsletter" || type === "newsletter_unsubscribe";

  if (!isNewsletterOp && !name) {
    return NextResponse.json({ error: "Please include your name." }, { status: 400 });
  }

  if (phone && !isValidPhone(phone)) {
    return NextResponse.json({ error: "Please enter a valid contact phone number." }, { status: 400 });
  }

  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  const resendAudienceId = (process.env.RESEND_AUDIENCE_ID || "").trim();
  const recipient = (
    process.env.INQUIRY_RECIPIENT_EMAIL ||
    process.env.NEXT_PUBLIC_CONCIERGE_EMAIL ||
    ""
  ).trim();
  const fromEmail = (process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev").trim();

  // Genuine Newsletter Audience API (handles subscribe, duplicates & unsubscribe cleanly)
  if (isNewsletterOp) {
    if (!resendKey || (!resendAudienceId && !recipient)) {
      return NextResponse.json(
        {
          delivered: false,
          code: "EMAIL_PROVIDER_NOT_CONFIGURED",
          message:
            "Input validated, but transactional email marketing service is not configured yet in this environment. No subscription or change was stored.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    if (resendAudienceId) {
      try {
        if (type === "newsletter_unsubscribe") {
          const unsubRes = await fetch(
            `https://api.resend.com/audiences/${encodeURIComponent(resendAudienceId)}/contacts/${encodeURIComponent(email)}`,
            {
              method: "PATCH",
              headers: {
                Authorization: `Bearer ${resendKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ unsubscribed: true }),
              cache: "no-store",
            }
          );
          if (!unsubRes.ok && unsubRes.status !== 404) {
            return NextResponse.json(
              { error: "Unable to process unsubscribe request right now." },
              { status: 502, headers: NO_STORE_HEADERS }
            );
          }
          return NextResponse.json(
            {
              delivered: true,
              unsubscribed: true,
              message: `${email} has been unsubscribed from NEIYALI correspondence.`,
            },
            { headers: NO_STORE_HEADERS }
          );
        }

        // Check existing audience contact first or handle duplicate gracefully
        const subRes = await fetch(
          `https://api.resend.com/audiences/${encodeURIComponent(resendAudienceId)}/contacts`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email,
              unsubscribed: false,
            }),
            cache: "no-store",
          }
        );

        const subData = (await subRes.json().catch(() => ({}))) as { message?: string };
        const duplicate =
          subRes.status === 409 ||
          /already exists|duplicate/i.test(subData.message || "");

        if (duplicate) {
          // Ensure previously unsubscribed contact is cleanly re-enabled if subscribing again
          await fetch(
            `https://api.resend.com/audiences/${encodeURIComponent(resendAudienceId)}/contacts/${encodeURIComponent(email)}`,
            {
              method: "PATCH",
              headers: {
                Authorization: `Bearer ${resendKey}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ unsubscribed: false }),
              cache: "no-store",
            }
          ).catch(() => {});
          return NextResponse.json(
            {
              delivered: true,
              duplicate: true,
              message: "This email is already subscribed to NEIYALI correspondence.",
            },
            { headers: NO_STORE_HEADERS }
          );
        }

        if (!subRes.ok) {
          return NextResponse.json(
            { error: "Subscription provider returned an error. Please retry later." },
            { status: 502, headers: NO_STORE_HEADERS }
          );
        }

        return NextResponse.json(
          {
            delivered: true,
            duplicate: false,
            message: "Subscribed cleanly to NEIYALI Atelier correspondence.",
          },
          { headers: NO_STORE_HEADERS }
        );
      } catch {
        return NextResponse.json({ error: "Unable to reach newsletter service." }, { status: 502 });
      }
    }
  }

  if (!resendKey || !recipient) {
    return NextResponse.json(
      {
        delivered: false,
        code: "EMAIL_PROVIDER_NOT_CONFIGURED",
        message:
          "Input validated, but transactional email delivery is not configured yet in this environment. Please contact the store owner directly.",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const emailSubject = `[NEIYALI ${type.toUpperCase()}] ${subject || name || email}`;
  const textContent = [
    `Submission Type: ${type}`,
    name ? `Name: ${name}` : null,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    body.preferredDate ? `Date: ${cleanText(body.preferredDate, 30)}` : null,
    body.preferredSlot ? `Time Slot: ${cleanText(body.preferredSlot, 40)}` : null,
    body.itemsSummary ? `Items / Reference: ${cleanText(body.itemsSummary, 600)}` : null,
    message ? `Message:\n${message}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipient],
        reply_to: email,
        subject: emailSubject,
        text: textContent,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Email delivery service returned an error. Please try again later." },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        delivered: true,
        type,
        message:
          type === "newsletter_unsubscribe"
            ? `Unsubscribe request forwarded to the NEIYALI mailing desk for ${email}.`
            : undefined,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json({ error: "Unable to connect to email provider." }, { status: 502 });
  }
}
