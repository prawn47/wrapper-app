import { z } from 'zod';

export const blogIngestSchema = z.object({
  title: z.string().min(3),
  slug: z.string().optional(),
  content: z.string().min(10),
  tags: z.array(z.string()).optional(),
  isMembersOnly: z.boolean().optional(),
  publishedAt: z.string().datetime().optional(),
  excerpt: z.string().optional()
});

export type BlogIngestPayload = z.infer<typeof blogIngestSchema>;
