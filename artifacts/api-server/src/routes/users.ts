import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { CreateUserBody } from "@workspace/api-zod";
import { eq, count } from "drizzle-orm";

const router: IRouter = Router();

// POST /users - Register a new user
router.post("/users", async (req, res) => {
  const parsed = CreateUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { fullName, email, university, fieldOfInterest, experienceLevel, interests } = parsed.data;

  // Check if email already exists
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const [user] = await db.insert(usersTable).values({
    fullName,
    email,
    university,
    fieldOfInterest,
    experienceLevel,
    interests,
  }).returning();

  res.status(201).json({
    ...user,
    createdAt: user.createdAt.toISOString(),
  });
});

// GET /users/count - Get total user count
router.get("/users/count", async (_req, res) => {
  const [result] = await db.select({ count: count() }).from(usersTable);
  res.json({ count: Number(result.count) });
});

export default router;
