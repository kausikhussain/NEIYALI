import test from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import {
  cleanText,
  isAllowedOrigin,
  isValidEmail,
  isValidIndianPin,
  isValidPhone,
  sanitizePolicyHtml,
} from "../lib/security/validate";
import { checkRateLimit } from "../lib/security/rate-limit";

test("Input validators enforce safe email, phone, and Indian PIN patterns", () => {
  assert.equal(isValidEmail("patron@neiyali.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);

  assert.equal(isValidPhone("+91 98400 00000"), true);
  assert.equal(isValidPhone("123"), false);

  assert.equal(isValidIndianPin("600001"), true);
  assert.equal(isValidIndianPin("60001"), false);
});

test("cleanText strips control chars and bounds length", () => {
  assert.equal(cleanText("Hello\u0000World", 20), "Hello World");
  assert.equal(cleanText("abcdef", 3), "abc");
});

test("sanitizePolicyHtml strips script tags and javascript URLs", () => {
  const dirty =
    '<p onclick="alert(1)">Safe</p><script>evil()</script><a href="javascript:steal()">link</a>';
  const clean = sanitizePolicyHtml(dirty);
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("onclick="));
  assert.ok(!clean.includes("javascript:"));
  assert.ok(clean.includes("Safe"));
});

test("checkRateLimit allows initial burst and enforces sliding window cap", () => {
  const bucket = `test-bucket-${Date.now()}`;
  for (let i = 0; i < 3; i++) {
    const res = checkRateLimit(bucket, 3, 10_000);
    assert.equal(res.allowed, true);
  }
  const blocked = checkRateLimit(bucket, 3, 10_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("HMAC SHA-256 signature verification helper logic detects tampering", async () => {
  process.env.RAZORPAY_KEY_SECRET = "test_secret_value_123";
  process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID = "rzp_test_123";
  const { verifyRazorpayPaymentSignature } = await import("../lib/payments/razorpay");

  const orderId = "order_test_001";
  const paymentId = "pay_test_002";
  const validSig = crypto
    .createHmac("sha256", "test_secret_value_123")
    .update(`${orderId}|${paymentId}`, "utf8")
    .digest("hex");

  assert.equal(
    verifyRazorpayPaymentSignature({ orderId, paymentId, signature: validSig }),
    true
  );
  assert.equal(
    verifyRazorpayPaymentSignature({ orderId, paymentId, signature: "tampered_sig" }),
    false
  );
});

test("verifyRazorpayWebhookSignature validates raw body HMAC and rejects tampering", async () => {
  process.env.RAZORPAY_WEBHOOK_SECRET = "whsec_test_999";
  const { verifyRazorpayWebhookSignature } = await import("../lib/payments/razorpay");
  const raw = JSON.stringify({ event: "payment.captured", payload: { id: "pay_1" } });
  const sig = crypto
    .createHmac("sha256", "whsec_test_999")
    .update(raw, "utf8")
    .digest("hex");

  assert.equal(verifyRazorpayWebhookSignature(raw, sig), true);
  assert.equal(verifyRazorpayWebhookSignature(raw, "invalid_sig"), false);
  assert.equal(verifyRazorpayWebhookSignature(raw, null), false);
});

test("isAllowedOrigin permits same-host/server requests and blocks foreign origins", () => {
  assert.equal(isAllowedOrigin(null, "neiyali.com", "https://neiyali.com"), true);
  assert.equal(isAllowedOrigin("https://neiyali.com", "neiyali.com", "https://neiyali.com"), true);
  assert.equal(isAllowedOrigin("http://localhost:3000", "localhost:3000", "https://neiyali.com"), true);
  assert.equal(isAllowedOrigin("https://evil.example", "neiyali.com", "https://neiyali.com"), false);
});
