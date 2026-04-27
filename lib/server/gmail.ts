import { google } from "googleapis";

import { prisma } from "@/lib/prisma";

function getOAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? "";
  const redirectUri = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/auth/callback/google`;

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export async function getGmailClientForUser(userId: string) {
  const account = await prisma.account.findFirst({
    where: { userId, provider: "google" },
  });

  if (!account) {
    throw new Error("GOOGLE_ACCOUNT_NOT_FOUND");
  }

  const oauth2 = getOAuthClient();
  oauth2.setCredentials({
    access_token: account.access_token ?? undefined,
    refresh_token: account.refresh_token ?? undefined,
    expiry_date: account.expires_at ? account.expires_at * 1000 : undefined,
    id_token: account.id_token ?? undefined,
    scope: account.scope ?? undefined,
    token_type: account.token_type ?? undefined,
  });

  const gmail = google.gmail({ version: "v1", auth: oauth2 });
  return { gmail, oauth2, account };
}
