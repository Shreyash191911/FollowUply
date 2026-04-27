import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";

export async function requireUserId(): Promise<string> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) throw new Error("UNAUTHORIZED");
  return userId;
}

export async function getSessionUser() {
  return getServerSession(authOptions);
}
