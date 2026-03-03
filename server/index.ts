import express, { Request, Response, NextFunction } from "express";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";

console.log("✅ server/index.ts started");

const app = express();
const httpServer = createServer(app);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

(async () => {
  try {
    console.log("🔄 Registering routes...");
    await registerRoutes(httpServer, app);
    console.log("✅ Routes registered successfully");

    // Global error handler
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      console.error("❌ Express error:", err);
      res.status(err.status || 500).json({
        message: err.message || "Internal Server Error",
      });
    });

    // Frontend handling
    if (process.env.NODE_ENV === "production") {
      console.log("📦 Serving static frontend (production)");
      serveStatic(app);
    } else {
      console.log("⚡ Starting Vite dev server");
      const { setupVite } = await import("./vite");
      await setupVite(httpServer, app);
    }

    // Start server
    const port = Number(process.env.PORT || 5000);
    httpServer.listen(port, "0.0.0.0", () => {
      console.log("🚀 SERVER STARTED SUCCESSFULLY");
      console.log(`🌐 Server running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("🔥 SERVER FAILED TO START:", error);
  }
})();
