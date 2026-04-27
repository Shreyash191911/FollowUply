import { PrismaClient, SubscriptionStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const demoEmail = "demo@followuply.local";

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      email: demoEmail,
      name: "Demo User",
      subscriptionStatus: SubscriptionStatus.FREE,
      usageCount: 2,
    },
  });

  await prisma.emailThread.createMany({
    data: [
      {
        userId: user.id,
        threadId: "demo-thread-1",
        recipient: "client-one@example.com",
        subject: "Website redesign proposal",
        snippet: "Following up on the proposal we sent last week.",
        lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4),
        lastReplyAt: null,
        needsFollowUp: true,
      },
      {
        userId: user.id,
        threadId: "demo-thread-2",
        recipient: "client-two@example.com",
        subject: "Monthly retainer update",
        snippet: "Thanks for the quick confirmation.",
        lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
        lastReplyAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
        needsFollowUp: false,
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
