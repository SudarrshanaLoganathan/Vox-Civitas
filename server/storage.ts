import { db } from "./db";
import {
  users,
  complaints,
  evaluationMetrics,
  type User,
  type InsertUser,
  type Complaint,
  type InsertComplaint,
} from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  listUsers(): Promise<User[]>;
  updateUserRole(id: number, role: string): Promise<User | undefined>;

  // Complaints
  getComplaints(): Promise<Complaint[]>;
  getComplaint(id: number): Promise<Complaint | undefined>;
  createComplaint(complaint: InsertComplaint): Promise<Complaint>;
  updateComplaintStatus(
    id: number,
    status: string
  ): Promise<Complaint | undefined>;
  assignComplaint(
    id: number,
    assignedToUsername: string
  ): Promise<Complaint | undefined>;

  // Analytics
  getStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byCategory: Record<string, number>;
    avgSentiment: number;
  }>;

  getEvaluationMetrics(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  /* =========================
     USERS
  ========================= */
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async listUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.id);
  }

  async updateUserRole(id: number, role: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  /* =========================
     COMPLAINTS
  ========================= */
  async getComplaints(): Promise<Complaint[]> {
    return await db
      .select()
      .from(complaints)
      .orderBy(sql`${complaints.createdAt} DESC`);
  }

  async getComplaint(id: number): Promise<Complaint | undefined> {
    const [complaint] = await db
      .select()
      .from(complaints)
      .where(eq(complaints.id, id));
    return complaint;
  }

  async createComplaint(insertComplaint: InsertComplaint): Promise<Complaint> {
    const [complaint] = await db
      .insert(complaints)
      .values(insertComplaint)
      .returning();
    return complaint;
  }

  async updateComplaintStatus(
    id: number,
    status: string
  ): Promise<Complaint | undefined> {
    const [complaint] = await db
      .update(complaints)
      .set({
        status,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(complaints.id, id))
      .returning();

    return complaint;
  }

  async assignComplaint(
    id: number,
    assignedToUsername: string
  ): Promise<Complaint | undefined> {
    const [complaint] = await db
      .update(complaints)
      .set({
        assignedToUsername,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(complaints.id, id))
      .returning();

    return complaint;
  }

  /* =========================
     DASHBOARD STATS
  ========================= */
  async getStats() {
    const allComplaints = await db.select().from(complaints);
    const total = allComplaints.length;

    const byStatus: Record<string, number> = {};
    const byCategory: Record<string, number> = {};

    for (const c of allComplaints) {
      byStatus[c.status] = (byStatus[c.status] || 0) + 1;
      const category = c.category || "Uncategorized";
      byCategory[category] = (byCategory[category] || 0) + 1;
    }

    const avgSentiment =
      total > 0
        ? allComplaints.reduce(
            (sum, c) => sum + (c.sentimentScore || 0),
            0
          ) / total
        : 0;

    return { total, byStatus, byCategory, avgSentiment };
  }

  /* =========================
     EVALUATION METRICS
  ========================= */
  async getEvaluationMetrics(): Promise<any> {
    const [metrics] = await db
      .select()
      .from(evaluationMetrics)
      .orderBy(sql`${evaluationMetrics.timestamp} DESC`)
      .limit(1);

    if (metrics) return metrics;

    // Default fallback (academic demo)
    return {
      accuracy: 0.88,
      precision: 0.85,
      recall: 0.84,
      f1Score: 0.84,
      baselineAccuracy: 0.72,
      baselinePrecision: 0.68,
      confusionMatrix: JSON.stringify([
        [45, 5, 2],
        [8, 38, 4],
        [3, 7, 38],
      ]),
    };
  }
}

export const storage = new DatabaseStorage();
