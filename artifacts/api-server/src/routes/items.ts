import { Router, type IRouter } from "express";
import { db, itemsTable } from "@workspace/db";
import {
  CreateItemBody,
  UpdateItemBody,
  ListItemsQueryParams,
  GetItemParams,
  GetClosingSoonItemsQueryParams,
  GetRecommendedItemsQueryParams,
  DeleteItemParams,
  UpdateItemParams,
} from "@workspace/api-zod";
import { eq, count, ilike, and, or, sql } from "drizzle-orm";

const router: IRouter = Router();

// ── Stat / feed routes (must be registered BEFORE /:id) ─────────────────────

// GET /items/summary
router.get("/items/summary", async (_req, res) => {
  const categoryRows = await db
    .select({ category: itemsTable.category, count: count() })
    .from(itemsTable)
    .where(eq(itemsTable.status, "published"))
    .groupBy(itemsTable.category);

  const locationRows = await db
    .select({ locationType: itemsTable.locationType, count: count() })
    .from(itemsTable)
    .where(eq(itemsTable.status, "published"))
    .groupBy(itemsTable.locationType);

  const [totalResult] = await db
    .select({ count: count() })
    .from(itemsTable)
    .where(eq(itemsTable.status, "published"));

  res.json({
    categories: categoryRows.map((r) => ({ category: r.category, count: Number(r.count) })),
    locations: locationRows.map((r) => ({ locationType: r.locationType, count: Number(r.count) })),
    total: Number(totalResult.count),
  });
});

// GET /items/featured — Jordan Tech Brief newsletter
router.get("/items/featured", async (_req, res) => {
  const [topJordanOpportunity] = await db
    .select()
    .from(itemsTable)
    .where(
      and(
        eq(itemsTable.locationType, "jordan"),
        eq(itemsTable.availableForJordanians, true),
        eq(itemsTable.status, "published")
      )
    )
    .orderBy(sql`${itemsTable.createdAt} DESC`)
    .limit(1);

  const [topOnlineOpportunity] = await db
    .select()
    .from(itemsTable)
    .where(
      and(
        eq(itemsTable.locationType, "online"),
        eq(itemsTable.availableForJordanians, true),
        eq(itemsTable.status, "published")
      )
    )
    .orderBy(sql`${itemsTable.createdAt} DESC`)
    .limit(1);

  const [topCompetitionOrHackathon] = await db
    .select()
    .from(itemsTable)
    .where(
      and(
        or(eq(itemsTable.category, "competition"), eq(itemsTable.category, "hackathon")),
        eq(itemsTable.availableForJordanians, true),
        eq(itemsTable.status, "published")
      )
    )
    .orderBy(sql`${itemsTable.jordanRelevance} DESC, ${itemsTable.createdAt} DESC`)
    .limit(1);

  const [aiToolOfDay] = await db
    .select()
    .from(itemsTable)
    .where(and(eq(itemsTable.category, "ai_tool"), eq(itemsTable.status, "published")))
    .orderBy(sql`RANDOM()`)
    .limit(1);

  const deadlineReminders = await db
    .select()
    .from(itemsTable)
    .where(
      and(
        sql`${itemsTable.deadline} IS NOT NULL`,
        eq(itemsTable.availableForJordanians, true),
        eq(itemsTable.status, "published")
      )
    )
    .orderBy(sql`${itemsTable.deadline} ASC`)
    .limit(3);

  res.json({
    topJordanOpportunity: topJordanOpportunity ? serializeItem(topJordanOpportunity) : null,
    topOnlineOpportunity: topOnlineOpportunity ? serializeItem(topOnlineOpportunity) : null,
    topCompetitionOrHackathon: topCompetitionOrHackathon ? serializeItem(topCompetitionOrHackathon) : null,
    aiToolOfDay: aiToolOfDay ? serializeItem(aiToolOfDay) : null,
    skillOfDay: "Master Git branching: branches, merges, and rebases in one afternoon session",
    deadlineReminders: deadlineReminders.map(serializeItem),
  });
});

// GET /items/closing-soon — deadlines within the next 14 days
router.get("/items/closing-soon", async (req, res) => {
  const parsed = GetClosingSoonItemsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 6) : 6;

  const items = await db
    .select()
    .from(itemsTable)
    .where(
      and(
        sql`${itemsTable.deadline} IS NOT NULL`,
        sql`${itemsTable.deadline} >= CURRENT_DATE::text`,
        sql`${itemsTable.deadline} <= (CURRENT_DATE + INTERVAL '14 days')::text`,
        eq(itemsTable.status, "published"),
        eq(itemsTable.availableForJordanians, true)
      )
    )
    .orderBy(sql`${itemsTable.deadline} ASC`)
    .limit(limit);

  res.json({ items: items.map(serializeItem), total: items.length });
});

// GET /items/recommended
router.get("/items/recommended", async (req, res) => {
  const parsed = GetRecommendedItemsQueryParams.safeParse(req.query);
  const { suitableFor, locationType, category, limit = 6 } = parsed.success ? parsed.data : { suitableFor: undefined, locationType: undefined, category: undefined, limit: 6 };

  const conditions = [eq(itemsTable.status, "published"), eq(itemsTable.availableForJordanians, true)];
  if (suitableFor) conditions.push(eq(itemsTable.suitableFor, suitableFor));
  if (locationType) conditions.push(eq(itemsTable.locationType, locationType));
  if (category) conditions.push(eq(itemsTable.category, category));

  const items = await db
    .select()
    .from(itemsTable)
    .where(and(...conditions))
    .orderBy(sql`${itemsTable.jordanRelevance} DESC, ${itemsTable.createdAt} DESC`)
    .limit(limit ?? 6);

  res.json({ items: items.map(serializeItem), total: items.length });
});

// ── List / create ─────────────────────────────────────────────────────────────

// GET /items
router.get("/items", async (req, res) => {
  const parsed = ListItemsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  const {
    category,
    locationType,
    jordanRelevance,
    availableForJordanians,
    suitableFor,
    status = "published",
    search,
    limit = 50,
    offset = 0,
  } = parsed.data;

  const conditions = [];
  if (status) conditions.push(eq(itemsTable.status, status));
  if (category) conditions.push(eq(itemsTable.category, category));
  if (locationType) conditions.push(eq(itemsTable.locationType, locationType));
  if (jordanRelevance) conditions.push(eq(itemsTable.jordanRelevance, jordanRelevance));
  if (availableForJordanians !== undefined)
    conditions.push(eq(itemsTable.availableForJordanians, availableForJordanians));
  if (suitableFor) conditions.push(eq(itemsTable.suitableFor, suitableFor));
  if (search) {
    conditions.push(
      or(ilike(itemsTable.title, `%${search}%`), ilike(itemsTable.summary, `%${search}%`))
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const items = await db
    .select()
    .from(itemsTable)
    .where(whereClause)
    .orderBy(sql`${itemsTable.jordanRelevance} DESC, ${itemsTable.createdAt} DESC`)
    .limit(limit)
    .offset(offset);

  const [{ count: totalCount }] = await db
    .select({ count: count() })
    .from(itemsTable)
    .where(whereClause);

  res.json({ items: items.map(serializeItem), total: Number(totalCount) });
});

// POST /items
router.post("/items", async (req, res) => {
  const parsed = CreateItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [item] = await db.insert(itemsTable).values(parsed.data).returning();
  res.status(201).json(serializeItem(item));
});

// ── Single item routes ────────────────────────────────────────────────────────

// GET /items/:id
router.get("/items/:id", async (req, res) => {
  const parsed = GetItemParams.safeParse({ id: req.params.id });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid item ID" });
    return;
  }

  const [item] = await db
    .select()
    .from(itemsTable)
    .where(eq(itemsTable.id, parsed.data.id))
    .limit(1);

  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  res.json(serializeItem(item));
});

// PATCH /items/:id
router.patch("/items/:id", async (req, res) => {
  const paramParsed = UpdateItemParams.safeParse({ id: req.params.id });
  if (!paramParsed.success) {
    res.status(400).json({ error: "Invalid item ID" });
    return;
  }

  const bodyParsed = UpdateItemBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const [existing] = await db
    .select()
    .from(itemsTable)
    .where(eq(itemsTable.id, paramParsed.data.id))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "Item not found" });
    return;
  }

  const [updated] = await db
    .update(itemsTable)
    .set(bodyParsed.data)
    .where(eq(itemsTable.id, paramParsed.data.id))
    .returning();

  res.json(serializeItem(updated));
});

// DELETE /items/:id
router.delete("/items/:id", async (req, res) => {
  const parsed = DeleteItemParams.safeParse({ id: req.params.id });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid item ID" });
    return;
  }

  await db.delete(itemsTable).where(eq(itemsTable.id, parsed.data.id));
  res.json({ success: true });
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function serializeItem(item: typeof itemsTable.$inferSelect) {
  return {
    ...item,
    createdAt: item.createdAt.toISOString(),
  };
}

export default router;
