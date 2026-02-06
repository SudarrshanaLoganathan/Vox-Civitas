import { pgTable, text, serial, integer, boolean, timestamp, real, varchar } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

// Users (Citizens, Admins, Authorities)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(), // In a real app, hashed.
  role: text("role").notNull().default("citizen"), // citizen, admin, authority
  email: text("email"),
});

// Complaints
export const complaints = pgTable("complaints", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  category: text("category"), // Predicted or user-selected
  status: text("status").notNull().default("pending"), // pending, in_progress, resolved, rejected
  
  // AI Analyzed Fields
  sentimentScore: real("sentiment_score"), // -1 to 1
  sentimentLabel: text("sentiment_label"), // positive, neutral, negative
  priorityScore: real("priority_score"), // 0 to 10
  urgency: text("urgency"), // low, medium, high
  priorityReason: text("priority_reason"), // AI explanation
  
  userId: integer("user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Performance metrics for Admin Analytics
export const evaluationMetrics = pgTable("evaluation_metrics", {
  id: serial("id").primaryKey(),
  accuracy: real("accuracy").notNull(),
  precision: real("precision").notNull(),
  recall: real("recall").notNull(),
  f1Score: real("f1_score").notNull(),
  baselineAccuracy: real("baseline_accuracy").notNull(),
  baselinePrecision: real("baseline_precision").notNull(),
  confusionMatrix: text("confusion_matrix").notNull(), // JSON string
  timestamp: timestamp("timestamp").defaultNow(),
});

// Chat (Merged from integration)
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

// === RELATIONS ===
export const complaintsRelations = relations(complaints, ({ one }) => ({
  user: one(users, {
    fields: [complaints.userId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ many }) => ({
  messages: many(messages),
}));


// === SCHEMAS & TYPES ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertComplaintSchema = createInsertSchema(complaints).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  sentimentScore: true,
  sentimentLabel: true,
  priorityScore: true,
  urgency: true,
  status: true // Status starts as pending
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});


// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Complaint = typeof complaints.$inferSelect;
export type InsertComplaint = z.infer<typeof insertComplaintSchema>;

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

// API Types
export type CreateComplaintRequest = InsertComplaint;
export type UpdateComplaintStatusRequest = { status: string };
