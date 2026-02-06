import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./replit_integrations/audio"; // Reusing the client setup from audio integration

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Complaints API

  app.get(api.complaints.list.path, async (req, res) => {
    const complaints = await storage.getComplaints();
    res.json(complaints);
  });

  app.get(api.complaints.get.path, async (req, res) => {
    const complaint = await storage.getComplaint(Number(req.params.id));
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    res.json(complaint);
  });

  app.post(api.complaints.create.path, async (req, res) => {
    try {
      const input = api.complaints.create.input.parse(req.body);

      // AI Analysis
      let aiAnalysis: {
        category: string;
        sentimentScore: number;
        sentimentLabel: string;
        urgency: string;
        priorityScore: number;
        priorityReason?: string;
      } = {
        category: "Other",
        sentimentScore: 0,
        sentimentLabel: "Neutral",
        urgency: "Medium",
        priorityScore: 5
      };

      try {
        const prompt = `Analyze the following civic complaint:
        Title: ${input.title}
        Description: ${input.description}
        Location: ${input.location}

        Return a JSON object with:
        - category: one of [Infrastructure, Sanitation, Water, Power, Transport, Other]
        - sentiment_score: number between -1 (negative) and 1 (positive)
        - sentiment_label: one of [Positive, Neutral, Negative]
        - urgency: one of [Low, Medium, High]
        - priority_score: number between 0 and 10 based on urgency and sentiment (10 is highest priority)`;

        const response = await openai.chat.completions.create({
          model: "gpt-5.1",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
        });

        const content = response.choices[0].message.content;
        if (content) {
          const parsed = JSON.parse(content);
          aiAnalysis = {
            category: parsed.category || "Other",
            sentimentScore: parsed.sentiment_score || 0,
            sentimentLabel: parsed.sentiment_label || "Neutral",
            urgency: parsed.urgency || "Medium",
            priorityScore: parsed.priority_score || 5,
            priorityReason: parsed.reason || `Analysis based on ${parsed.sentiment_label} sentiment and ${parsed.urgency} urgency.`
          };
        }
      } catch (error) {
        console.error("AI Analysis failed:", error);
      }

      const complaint = await storage.createComplaint({
        ...input,
        category: input.category || aiAnalysis.category,
        sentimentScore: aiAnalysis.sentimentScore,
        sentimentLabel: aiAnalysis.sentimentLabel,
        urgency: aiAnalysis.urgency,
        priorityScore: aiAnalysis.priorityScore,
        priorityReason: aiAnalysis.priorityReason || null
      } as any);

      res.status(201).json(complaint);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch(api.complaints.updateStatus.path, async (req, res) => {
    try {
      const { status } = req.body;
      const complaint = await storage.updateComplaintStatus(Number(req.params.id), status);
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }
      res.json(complaint);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete(api.complaints.delete.path, async (req, res) => {
    // Implement delete logic if needed, currently just placeholder in routes
    res.status(501).json({ message: "Not implemented" });
  });

  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get(api.evaluation.get.path, async (req, res) => {
    const metrics = await storage.getEvaluationMetrics();
    res.json(metrics);
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingComplaints = await storage.getComplaints();
  if (existingComplaints.length === 0) {
    console.log("Seeding database with initial complaints...");
    
    const sampleComplaints = [
      {
        title: "Pothole on Main Street",
        description: "There is a large pothole near the intersection of Main St and 5th Ave. It's dangerous for cyclists.",
        location: "Main St & 5th Ave",
        category: "Infrastructure",
        status: "pending",
        sentimentScore: -0.6,
        sentimentLabel: "Negative",
        priorityScore: 7.5,
        urgency: "High"
      },
      {
        title: "Garbage not collected",
        description: "Trash collection was missed this week in the downtown area. Piles are accumulating.",
        location: "Downtown District",
        category: "Sanitation",
        status: "in_progress",
        sentimentScore: -0.8,
        sentimentLabel: "Negative",
        priorityScore: 8.0,
        urgency: "High"
      },
      {
        title: "Street light flickering",
        description: "The street light outside the community center is flickering constantly.",
        location: "Community Center",
        category: "Power",
        status: "resolved",
        sentimentScore: -0.3,
        sentimentLabel: "Negative",
        priorityScore: 4.0,
        urgency: "Low"
      },
      {
        title: "Water pipe leaking",
        description: "Clean water is leaking from a pipe near the park entrance.",
        location: "Central Park Entrance",
        category: "Water",
        status: "pending",
        sentimentScore: -0.5,
        sentimentLabel: "Negative",
        priorityScore: 6.5,
        urgency: "Medium"
      },
      {
        title: "Public Park Bench Broken",
        description: "One of the benches in the north side of the park is broken.",
        location: "North Park",
        category: "Infrastructure",
        status: "pending",
        sentimentScore: -0.4,
        sentimentLabel: "Negative",
        priorityScore: 3.0,
        urgency: "Low"
      }
    ];

    for (const c of sampleComplaints) {
      await storage.createComplaint(c);
    }
    console.log("Database seeded!");
  }
}
