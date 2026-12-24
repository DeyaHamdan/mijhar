import { Router, type IRouter } from "express";
import { db, newsletterSubscribersTable } from "@workspace/db";
import { SubscribeNewsletterBody } from "@workspace/api-zod";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

// POST /newsletter/subscribe
router.post("/newsletter/subscribe", async (req, res) => {
  const parsed = SubscribeNewsletterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { email, name } = parsed.data;

  const existing = await db
    .select()
    .from(newsletterSubscribersTable)
    .where(eq(newsletterSubscribersTable.email, email))
    .limit(1);

  if (existing.length > 0) {
    res.status(409).json({ error: "Email already subscribed" });
    return;
  }

  const [subscriber] = await db
    .insert(newsletterSubscribersTable)
    .values({ email, name: name ?? null })
    .returning();

  res.status(201).json({
    ...subscriber,
    createdAt: subscriber.createdAt.toISOString(),
  });
});

// GET /newsletter/count
router.get("/newsletter/count", async (_req, res) => {
  const [result] = await db.select({ count: count() }).from(newsletterSubscribersTable);
  res.json({ count: Number(result.count) });
});

export default router;
