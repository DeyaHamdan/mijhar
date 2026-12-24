import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const itemsTable = pgTable("items", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  organizer: text("organizer"),
  deadline: text("deadline"),
  suitableFor: text("suitable_for").notNull(),
  eligibility: text("eligibility"),
  tags: text("tags").array(),
  sourceLink: text("source_link").notNull(),
  whyItMatters: text("why_it_matters").notNull(),
  locationType: text("location_type").notNull().default("global"),
  city: text("city"),
  availableForJordanians: boolean("available_for_jordanians").notNull().default(true),
  jordanRelevance: text("jordan_relevance").notNull().default("high"),
  status: text("status").notNull().default("published"),
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertItemSchema = createInsertSchema(itemsTable).omit({ id: true, createdAt: true });
export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof itemsTable.$inferSelect;
