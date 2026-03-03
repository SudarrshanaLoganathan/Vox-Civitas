/**
 * OpenAI Audio Client
 * -------------------
 * Disabled for local development and academic prototype.
 * Vox Civitas focuses on civic analytics, prioritization,
 * and decision-support, not voice/audio features.
 *
 * This stub prevents runtime errors due to missing API keys.
 */

// Explicitly export null clients to avoid crashes
export const openai = null;

// Dummy types to satisfy imports (if referenced elsewhere)
export type AudioFormat =
  | "wav"
  | "mp3"
  | "webm"
  | "mp4"
  | "ogg"
  | "unknown";

// ---- Stub functions (NO-OP) ---- //

export async function detectAudioFormat(): Promise<AudioFormat> {
  return "unknown";
}

export async function convertToWav(): Promise<Buffer> {
  throw new Error("Audio features are disabled in this build.");
}

export async function ensureCompatibleFormat(): Promise<{
  buffer: Buffer;
  format: "wav" | "mp3";
}> {
  throw new Error("Audio features are disabled in this build.");
}

export async function voiceChat(): Promise<{
  transcript: string;
  audioResponse: Buffer;
}> {
  throw new Error("Voice chat is disabled in this build.");
}

export async function voiceChatStream(): Promise<AsyncIterable<any>> {
  throw new Error("Voice chat streaming is disabled in this build.");
}

export async function textToSpeech(): Promise<Buffer> {
  throw new Error("Text-to-speech is disabled in this build.");
}

export async function textToSpeechStream(): Promise<AsyncIterable<string>> {
  throw new Error("Text-to-speech streaming is disabled in this build.");
}

export async function speechToText(): Promise<string> {
  throw new Error("Speech-to-text is disabled in this build.");
}

export async function speechToTextStream(): Promise<AsyncIterable<string>> {
  throw new Error("Speech-to-text streaming is disabled in this build.");
}
