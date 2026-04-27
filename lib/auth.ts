import { PrismaAdapter } from "@auth/prisma-adapter";
import { SubscriptionStatus } from "@prisma/client";
import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          // Base scopes used by NextAuth + profile
          scope: [
            "openid",
            "email",
            "profile",
            // Gmail read + send for MVP
            "https://www.googleapis.com/auth/gmail.readonly",
            "https://www.googleapis.com/auth/gmail.send",
          ].join(" "),
          // Ensure we can refresh tokens server-side
          access_type: "offline",
          prompt: "consent",
        },
      },
    }),
  ],
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.subscriptionStatus =
          (user as { subscriptionStatus?: SubscriptionStatus }).subscriptionStatus ??
          SubscriptionStatus.FREE;
        session.user.usageCount = (user as { usageCount?: number }).usageCount ?? 0;
      }

      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
