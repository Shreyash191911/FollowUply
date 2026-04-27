import { z } from "zod";

import { upsertEmailThreadForUser } from "@/lib/services/email-threads";
import { getGmailClientForUser } from "@/lib/server/gmail";
import { jsonError, jsonOk } from "@/lib/server/http";
import { requireUserId } from "@/lib/server/session";

const querySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(30),
  max: z.coerce.number().int().min(1).max(50).default(15),
});

function header(headers: Array<{ name?: string | null; value?: string | null }> | null | undefined, key: string) {
  const v = headers?.find((h) => (h.name ?? "").toLowerCase() === key.toLowerCase())?.value ?? "";
  return v;
}

function parseDate(dateHeader: string): Date {
  const d = new Date(dateHeader);
  if (Number.isNaN(d.getTime())) return new Date();
  return d;
}

export async function POST(req: Request) {
  try {
    const userId = await requireUserId();

    const url = new URL(req.url);
    const { days, max } = querySchema.parse(Object.fromEntries(url.searchParams.entries()));

    const { gmail } = await getGmailClientForUser(userId);

    const profile = await gmail.users.getProfile({ userId: "me" });
    const meEmail = profile.data.emailAddress ?? "";

    const list = await gmail.users.messages.list({
      userId: "me",
      maxResults: max,
      q: `in:sent newer_than:${days}d`,
    });

    const messages = list.data.messages ?? [];

    let upserted = 0;
    for (const msg of messages) {
      if (!msg.threadId) continue;

      const thread = await gmail.users.threads.get({
        userId: "me",
        id: msg.threadId,
        format: "metadata",
        metadataHeaders: ["To", "From", "Subject", "Date"],
      });

      const threadMessages = thread.data.messages ?? [];
      if (threadMessages.length === 0) continue;

      // Determine last message timestamp (any sender)
      let lastMessageAt = new Date(0);
      let lastIncomingAt: Date | null = null;
      let subject = "";
      let recipient = "";
      const snippet = thread.data.snippet ?? undefined;

      for (const tm of threadMessages) {
        const h = tm.payload?.headers ?? [];
        const from = header(h, "From");
        const to = header(h, "To");
        const s = header(h, "Subject");
        const date = parseDate(header(h, "Date"));

        if (date > lastMessageAt) lastMessageAt = date;
        if (!subject && s) subject = s;
        if (!recipient && to) recipient = to;

        const isFromMe = meEmail && from.toLowerCase().includes(meEmail.toLowerCase());
        if (!isFromMe) {
          if (!lastIncomingAt || date > lastIncomingAt) lastIncomingAt = date;
        }
      }

      if (!subject) subject = "(no subject)";
      if (!recipient) recipient = "(unknown recipient)";

      await upsertEmailThreadForUser(userId, {
        threadId: msg.threadId,
        recipient,
        subject,
        snippet,
        lastMessageAt,
        lastReplyAt: lastIncomingAt,
      });

      upserted += 1;
    }

    return jsonOk({ ok: true, upserted, scanned: messages.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "UNKNOWN_ERROR";

    if (message === "UNAUTHORIZED") return jsonError("Unauthorized", 401);
    if (message === "GOOGLE_ACCOUNT_NOT_FOUND") return jsonError("Google account not connected", 400);

    // Most common case after adding new scopes: user must re-consent to obtain refresh_token.
    if (message.toLowerCase().includes("insufficient") || message.toLowerCase().includes("permission")) {
      return jsonError("Gmail permissions missing. Reconnect Google in Settings.", 403);
    }

    return jsonError(message, 500);
  }
}

