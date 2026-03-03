import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";

/* =========================================
   AI SENTIMENT + PRIORITY ANALYSIS
========================================= */
function analyzeComplaint(description: string) {
  const text = description.toLowerCase();

  let sentimentScore = 0;
  let sentimentLabel = "Neutral";
  let urgency = "Low";

  if (
    text.includes("urgent") ||
    text.includes("danger") ||
    text.includes("accident") ||
    text.includes("children") ||
    text.includes("school") ||
    text.includes("immediately") ||
    text.includes("injury")
  ) {
    sentimentScore = -0.8;
    sentimentLabel = "Negative";
    urgency = "High";
  } else if (
    text.includes("delay") ||
    text.includes("problem") ||
    text.includes("bad") ||
    text.includes("damage") ||
    text.includes("issue")
  ) {
    sentimentScore = -0.5;
    sentimentLabel = "Negative";
    urgency = "Medium";
  } else if (
    text.includes("good") ||
    text.includes("appreciate") ||
    text.includes("thanks")
  ) {
    sentimentScore = 0.6;
    sentimentLabel = "Positive";
    urgency = "Low";
  }

  const priorityScore = Math.abs(sentimentScore) * 10;

  return {
    sentimentScore,
    sentimentLabel,
    urgency,
    priorityScore,
    priorityReason: "Auto-calculated using keyword-based AI model",
  };
}

/**
 * ✅ MUST be exported
 */
export async function registerRoutes(_server: Server, app: Express) {
  /* =========================
     USERS
  ========================= */

  app.post("/api/signup", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existing = await storage.getUserByUsername(username);
    if (existing) {
      return res.status(400).json({ message: "Username already taken" });
    }

    const user = await storage.createUser({
      username,
      password,
      role: "citizen",
      email: null,
    });

    return res
      .status(201)
      .json({ id: user.id, username: user.username, role: user.role });
  });

  app.post("/api/login", async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    let user = await storage.getUserByUsername(username);

    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    if (user.username === "admin" && user.role !== "admin") {
      const updated = await storage.updateUserRole(user.id, "admin");
      if (updated) user = updated;
    }

    return res.json({
      id: user.id,
      username: user.username,
      role: user.role,
    });
  });

  /* =========================
     COMPLAINTS
  ========================= */

  app.get("/api/complaints", async (_req, res) => {
    const complaints = await storage.getComplaints();
    res.json(complaints);
  });

  app.get("/api/complaints/:id", async (req, res) => {
    const id = Number(req.params.id);
    const complaint = await storage.getComplaint(id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(complaint);
  });

  /* 🔥 FIXED COMPLAINT CREATION WITH AI */
  app.post("/api/complaints", async (req, res) => {
    const { description } = req.body;

    const analysis = analyzeComplaint(description || "");

    const complaint = await storage.createComplaint({
      ...req.body,
      sentimentScore: analysis.sentimentScore,
      sentimentLabel: analysis.sentimentLabel,
      urgency: analysis.urgency,
      priorityScore: analysis.priorityScore,
      priorityReason: analysis.priorityReason,
    });

    res.status(201).json(complaint);
  });

  app.patch("/api/complaints/:id/status", async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;
    const role = (req.headers["x-user-role"] as string) || "";

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    if (!["admin", "authority"].includes(role)) {
      return res
        .status(403)
        .json({ message: "Only authorities or admins can change status" });
    }

    const updated = await storage.updateComplaintStatus(id, status);

    if (!updated) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(updated);
  });

  app.patch("/api/complaints/:id/assign", async (req, res) => {
    const callerRole = (req.headers["x-user-role"] as string) || "";
    const id = Number(req.params.id);
    const { assignedToUsername } = req.body;

    if (callerRole !== "admin") {
      return res
        .status(403)
        .json({ message: "Only admins can assign complaints" });
    }

    if (!assignedToUsername) {
      return res
        .status(400)
        .json({ message: "assignedToUsername is required" });
    }

    const assignee = await storage.getUserByUsername(assignedToUsername);
    if (!assignee || assignee.role !== "authority") {
      return res
        .status(400)
        .json({ message: "Assignee must be an authority user" });
    }

    const updated = await storage.assignComplaint(id, assignedToUsername);
    if (!updated) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json(updated);
  });

  /* =========================
     DASHBOARD
  ========================= */

  app.get("/api/stats", async (_req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get("/api/evaluation-metrics", async (_req, res) => {
    const metrics = await storage.getEvaluationMetrics();
    res.json(metrics);
  });

  console.log("✅ API routes registered with AI analysis");
}
