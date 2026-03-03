import {
  sqliteTable,
  text,
  integer,
  real,
} from "drizzle-orm/sqlite-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

/* =========================
   USERS
========================= */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("citizen"), // citizen | admin | authority
  email: text("email"),
});

/* =========================
   COMPLAINTS
========================= */
export const complaints = sqliteTable("complaints", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  category: text("category"),

  status: text("status").notNull().default("pending"),

  // AI analysed fields
  sentimentScore: real("sentiment_score"),
  sentimentLabel: text("sentiment_label"),
  priorityScore: real("priority_score"),
  urgency: text("urgency"),
  priorityReason: text("priority_reason"),

  assignedToUsername: text("assigned_to_username"),

  userId: integer("user_id").references(() => users.id),

  createdAt: text("created_at")
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),

  updatedAt: text("updated_at")
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

/* =========================
   EVALUATION METRICS
========================= */
export const evaluationMetrics = sqliteTable("evaluation_metrics", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  accuracy: real("accuracy").notNull(),
  precision: real("precision").notNull(),
  recall: real("recall").notNull(),
  f1Score: real("f1_score").notNull(),

  baselineAccuracy: real("baseline_accuracy").notNull(),
  baselinePrecision: real("baseline_precision").notNull(),

  confusionMatrix: text("confusion_matrix").notNull(), // JSON string

  timestamp: text("timestamp")
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

/* =========================
   CHAT
========================= */
export const conversations = sqliteTable("conversations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  createdAt: text("created_at")
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),

  conversationId: integer("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),

  role: text("role").notNull(),
  content: text("content").notNull(),

  createdAt: text("created_at")
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

/* =========================
   RELATIONS
========================= */
export const complaintsRelations = relations(complaints, ({ one }) => ({
  user: one(users, {
    fields: [complaints.userId],
    references: [users.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ many }) => ({
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

/* =========================
   ZOD SCHEMAS
========================= */
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertComplaintSchema = createInsertSchema(complaints).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  sentimentScore: true,
  sentimentLabel: true,
  priorityScore: true,
  urgency: true,
  priorityReason: true,
  status: true,
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

/* =========================
   TYPES
========================= */
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = z.infer<typeof insertComplaintSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

/* =========================
   API TYPES
========================= */
export type CreateComplaintRequest = InsertComplaint;
export type UpdateComplaintStatusRequest = {
  status: string;
};
