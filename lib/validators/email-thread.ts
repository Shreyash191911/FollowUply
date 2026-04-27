import { z } from "zod";

export const upsertEmailThreadSchema = z.object({
  threadId: z.string().min(1).optional(),
  recipient: z.string().email(),
  subject: z.string().min(1).max(250),
  snippet: z.string().max(2000).optional(),
  lastMessageAt: z.coerce.date(),
  lastReplyAt: z.coerce.date().nullable().optional(),
});

export type UpsertEmailThreadInput = z.infer<typeof upsertEmailThreadSchema>;

export const followUpDelaySchema = z
  .number()
  .int()
  .min(1)
  .max(30)
  .default(2);
