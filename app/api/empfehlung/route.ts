export const dynamic = "force-dynamic";

import { createHash, randomUUID } from "crypto";
import {
  clientIp,
  honeypotFilled,
  jsonError,
  leadLimits,
  noStoreHeaders,
  originAllowed,
  parseLeadBody,
  rateLimit,
  readChallenge,
  sanitizeUtm,
  userAgentBlocked,
  type LeadBody,
} from "@/lib/lead-guard";
import { REFERRAL_SENDING, validateReferral, type ReferralInput } from "@/lib/referral";

/**
 * The referral form on /empfehlen. Same protection as the booklet form (origin, bot user agents,
 * rate limits, honeypot, signed challenge). Sends to n8n like every lead, lead_source
 * "empfehlung". Switched off by REFERRAL_SENDING (lib/referral.ts): until then every request is
 * refused before anything is sent.
 */

const GENERIC_ERROR = "invalid";

function reject(status: number, reason: string, body = GENERIC_ERROR) {
  console.warn(`[empfehlung] refused ${status} ${reason}`);
  return jsonError(status, body);
}

function n8nConfig() {
  const url = process.env.N8N_WEBHOOK_URL?.trim();
  const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
  if (!url || !secret) return null;
  try {
    return new URL(url).protocol === "https:" ? { url, secret } : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (!REFERRAL_SENDING) {
    return reject(503, "sending_off", "unavailable");
  }
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json") {
    return reject(415, "content_type");
  }
  if (!originAllowed(request)) {
    return reject(403, "origin");
  }
  if (userAgentBlocked(request)) {
    return reject(403, "user_agent");
  }

  const ip = clientIp(request);
  if (!rateLimit(`empfehlung:${ip}`, leadLimits.LEAD_MAX_PER_IP, leadLimits.LEAD_WINDOW_MS)) {
    return reject(429, "rate_ip", "rate_limited");
  }

  const parsed = parseLeadBody(await request.text());
  if (!parsed.ok) {
    return reject(400, "body");
  }
  const body = parsed.body as LeadBody & ReferralInput;

  if (honeypotFilled(body)) {
    console.warn("[empfehlung] honeypot filled, answered ok without sending");
    return Response.json({ ok: true }, { headers: noStoreHeaders() });
  }
  const challenge = readChallenge(body.challenge ?? "", ip);
  if (!challenge.ok) {
    return reject(400, challenge.reason);
  }

  const valid = validateReferral(body);
  if (!valid.ok) {
    return reject(400, valid.reason, valid.reason);
  }
  const lead = valid.request;

  const emailKey = createHash("sha256").update(lead.email).digest("hex").slice(0, 16);
  if (!rateLimit(`empfehlung-email:${emailKey}`, leadLimits.LEAD_MAX_PER_EMAIL, leadLimits.LEAD_WINDOW_MS)) {
    return reject(429, "rate_email", "rate_limited");
  }

  const n8n = n8nConfig();
  if (!n8n) {
    return reject(503, "n8n_not_configured", "unavailable");
  }

  const eventId = (typeof body.event_id === "string" && /^[\w-]{8,80}$/.test(body.event_id) ? body.event_id : "") || randomUUID();
  const payload = {
    auth_secret: n8n.secret,
    event_name: "Lead",
    lead_source: "empfehlung",
    event_id: eventId,
    event_time: Math.floor(Date.now() / 1000),
    action_source: "website",
    event_source_url: typeof body.event_source_url === "string" ? body.event_source_url.slice(0, 500) : undefined,
    utm: sanitizeUtm(body.utm),
    user: {
      name: `${lead.firstName} ${lead.lastName}`,
      email: lead.email,
      message: "Empfehlungsprogramm: bitte Empfehlungslink erstellen.",
      client_ip: ip === "unknown" ? undefined : ip,
      user_agent: request.headers.get("user-agent") ?? undefined,
    },
    details: { form: "empfehlung", first_name: lead.firstName, last_name: lead.lastName, consent: true },
  };

  try {
    const upstream = await fetch(n8n.url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-n8n-webhook-secret": n8n.secret },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!upstream.ok) {
      return reject(502, `n8n_status_${upstream.status}`, "unavailable");
    }
    const result: unknown = await upstream.json().catch(() => null);
    if (!result || typeof result !== "object" || !("ok" in result) || result.ok !== true) {
      return reject(502, "n8n_not_ok", "unavailable");
    }
  } catch (error) {
    return reject(502, `n8n_unreachable_${error instanceof Error ? error.name : "unknown"}`, "unavailable");
  }
  console.info(`[empfehlung] sent to n8n event=${eventId}`);
  return Response.json({ ok: true, event_id: eventId }, { headers: noStoreHeaders() });
}

export function GET() {
  return jsonError(405, GENERIC_ERROR);
}
