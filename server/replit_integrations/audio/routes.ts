import { Router, Request, Response } from "express";

const router = Router();

/**
 * AUDIO ROUTES
 * ------------
 * Audio features are intentionally disabled for Vox Civitas.
 * These routes exist only to prevent runtime / build failures.
 */

/**
 * Utility: safely extract string query param
 */
function getString(param: string | string[] | undefined): string | null {
  if (!param) return null;
  return Array.isArray(param) ? param[0] : param;
}

/**
 * POST /audio/transcribe
 */
router.post("/transcribe", async (req: Request, res: Response) => {
  return res.status(501).json({
    message: "Audio transcription is disabled in this build.",
  });
});

/**
 * POST /audio/tts
 */
router.post("/tts", async (req: Request, res: Response) => {
  return res.status(501).json({
    message: "Text-to-speech is disabled in this build.",
  });
});

/**
 * POST /audio/chat
 */
router.post("/chat", async (req: Request, res: Response) => {
  return res.status(501).json({
    message: "Voice chat is disabled in this build.",
  });
});

/**
 * GET /audio/status
 */
router.get("/status", (_req: Request, res: Response) => {
  res.json({
    enabled: false,
    reason: "Audio features are disabled for local development",
  });
});

export default router;
