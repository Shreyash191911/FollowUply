import { SubscriptionStatus } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      subscriptionStatus: SubscriptionStatus;
      usageCount: number;
    } & DefaultSession["user"];
  }
}
