import { prisma } from "@/lib/prisma";
import { DEFAULT_FOLLOW_UP_DELAY_DAYS } from "@/lib/subscription";
import {
  type UpsertEmailThreadInput,
  followUpDelaySchema,
  upsertEmailThreadSchema,
} from "@/lib/validators/email-thread";

function getCutoffDate(delayDays: number): Date {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - delayDays);
  return cutoff;
}

function shouldNeedFollowUp(input: UpsertEmailThreadInput, delayDays: number): boolean {
  const cutoff = getCutoffDate(delayDays);

  if (!input.lastReplyAt) {
    return input.lastMessageAt < cutoff;
  }

  return input.lastReplyAt < cutoff;
}

export async function upsertEmailThreadForUser(
  userId: string,
  input: UpsertEmailThreadInput,
  delayDays = DEFAULT_FOLLOW_UP_DELAY_DAYS,
) {
  const validated = upsertEmailThreadSchema.parse(input);
  const safeDelay = followUpDelaySchema.parse(delayDays);
  const needsFollowUp = shouldNeedFollowUp(validated, safeDelay);

  if (validated.threadId) {
    return prisma.emailThread.upsert({
      where: {
        userId_threadId: {
          userId,
          threadId: validated.threadId,
        },
      },
      create: {
        userId,
        threadId: validated.threadId,
        recipient: validated.recipient,
        subject: validated.subject,
        snippet: validated.snippet,
        lastMessageAt: validated.lastMessageAt,
        lastReplyAt: validated.lastReplyAt ?? null,
        needsFollowUp,
      },
      update: {
        recipient: validated.recipient,
        subject: validated.subject,
        snippet: validated.snippet,
        lastMessageAt: validated.lastMessageAt,
        lastReplyAt: validated.lastReplyAt ?? null,
        needsFollowUp,
      },
    });
  }

  return prisma.emailThread.create({
    data: {
      userId,
      recipient: validated.recipient,
      subject: validated.subject,
      snippet: validated.snippet,
      lastMessageAt: validated.lastMessageAt,
      lastReplyAt: validated.lastReplyAt ?? null,
      needsFollowUp,
    },
  });
}

export async function refreshFollowUpStatusForUser(
  userId: string,
  delayDays = DEFAULT_FOLLOW_UP_DELAY_DAYS,
) {
  const safeDelay = followUpDelaySchema.parse(delayDays);
  const cutoff = getCutoffDate(safeDelay);

  await prisma.emailThread.updateMany({
    where: {
      userId,
      OR: [{ lastReplyAt: null }, { lastReplyAt: { lt: cutoff } }],
      lastMessageAt: { lt: cutoff },
    },
    data: { needsFollowUp: true },
  });

  await prisma.emailThread.updateMany({
    where: {
      userId,
      OR: [{ lastReplyAt: { gte: cutoff } }, { lastMessageAt: { gte: cutoff } }],
    },
    data: { needsFollowUp: false },
  });
}

export async function getThreadBucketsForDashboard(userId: string) {
  const [needsFollowUp, replied] = await Promise.all([
    prisma.emailThread.findMany({
      where: { userId, needsFollowUp: true },
      orderBy: { lastMessageAt: "desc" },
    }),
    prisma.emailThread.findMany({
      where: { userId, needsFollowUp: false },
      orderBy: { lastMessageAt: "desc" },
      take: 50,
    }),
  ]);

  return { needsFollowUp, replied };
}
