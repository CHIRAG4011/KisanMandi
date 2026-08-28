import {
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("farmer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const farmersTable = pgTable("farmers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id).notNull(),
  farmerId: text("farmer_id").notNull().unique(),
  mobile: text("mobile").notNull(),
  state: text("state").notNull(),
  district: text("district").notNull(),
  village: text("village").notNull(),
  farmSize: numeric("farm_size").notNull(),
  language: text("language").notNull().default("English"),
  verificationStatus: text("verification_status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const cropsTable = pgTable("crops", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  varieties: text("varieties").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const marketsTable = pgTable("markets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  district: text("district").notNull(),
  state: text("state").notNull(),
  capacity: numeric("capacity").notNull(),
  currentCapacity: numeric("current_capacity").notNull(),
  supportedCrops: text("supported_crops").array().notNull(),
  status: text("status").notNull().default("open"),
  openHours: text("open_hours").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const listingsTable = pgTable("listings", {
  id: serial("id").primaryKey(),
  farmerId: integer("farmer_id").references(() => farmersTable.id).notNull(),
  cropId: integer("crop_id").references(() => cropsTable.id).notNull(),
  variety: text("variety").notNull(),
  quantity: numeric("quantity").notNull(),
  unit: text("unit").notNull(),
  expectedPrice: numeric("expected_price").notNull(),
  harvestDate: text("harvest_date").notNull(),
  grade: text("grade").notNull(),
  marketId: integer("market_id").references(() => marketsTable.id).notNull(),
  notes: text("notes"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const queueTable = pgTable("queue", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").references(() => listingsTable.id).notNull(),
  farmerId: integer("farmer_id").references(() => farmersTable.id).notNull(),
  marketId: integer("market_id").references(() => marketsTable.id).notNull(),
  token: integer("token").notNull(),
  priority: integer("priority").notNull(),
  priorityCategory: text("priority_category").notNull(),
  status: text("status").notNull().default("waiting"),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  farmerId: integer("farmer_id").references(() => farmersTable.id).notNull(),
  listingId: integer("listing_id").references(() => listingsTable.id).notNull(),
  marketId: integer("market_id").references(() => marketsTable.id).notNull(),
  crop: text("crop").notNull(),
  quantity: numeric("quantity").notNull(),
  unit: text("unit").notNull(),
  price: numeric("price").notNull(),
  total: numeric("total").notNull(),
  status: text("status").notNull().default("completed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const notificationsTable = pgTable("notifications", {
  id: serial("id").primaryKey(),
  farmerId: integer("farmer_id").references(() => farmersTable.id).notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  type: text("type").notNull(),
  unread: integer("unread").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const marketRulesTable = pgTable("market_rules", {
  id: serial("id").primaryKey(),
  marketId: integer("market_id").references(() => marketsTable.id).notNull(),
  priorityCategory: text("priority_category").notNull(),
  weight: integer("weight").notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const verificationRecordsTable = pgTable("verification_records", {
  id: serial("id").primaryKey(),
  farmerId: integer("farmer_id").references(() => farmersTable.id).notNull(),
  method: text("method").notNull(),
  status: text("status").notNull().default("verified"),
  verifiedAt: timestamp("verified_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true });
export const insertFarmerSchema = createInsertSchema(farmersTable).omit({ id: true });
export const insertMarketSchema = createInsertSchema(marketsTable).omit({ id: true });
export const insertListingSchema = createInsertSchema(listingsTable).omit({ id: true });
export const insertQueueSchema = createInsertSchema(queueTable).omit({ id: true });
export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true });
export const insertNotificationSchema = createInsertSchema(notificationsTable).omit({ id: true });
export const insertMarketRuleSchema = createInsertSchema(marketRulesTable).omit({ id: true });
export const insertVerificationRecordSchema = createInsertSchema(verificationRecordsTable).omit({ id: true });

export type UserRecord = z.infer<typeof insertUserSchema>;