/**
 * Voice Memo Routes
 * Defines HTTP routes for voice memo operations
 */

import { Router } from "express";
import { 
  createVoiceMemo, 
  processVoiceMemo, 
  getVoiceMemos, 
  getVoiceMemo, 
  updateVoiceMemo, 
  deleteVoiceMemo 
} from "../controllers/voiceMemoController";
import { singleAudioUpload } from "../middleware/upload";

const router = Router();

// POST /api/voice-memos - Create new voice memo with audio upload
router.post("/", singleAudioUpload, createVoiceMemo);

// POST /api/voice-memos/:id/process - Process voice memo with AI transcription
router.post("/:id/process", processVoiceMemo);

// GET /api/voice-memos - Get all voice memos
router.get("/", getVoiceMemos);

// GET /api/voice-memos/:id - Get specific voice memo
router.get("/:id", getVoiceMemo);

// PATCH /api/voice-memos/:id - Update voice memo
router.patch("/:id", updateVoiceMemo);

// DELETE /api/voice-memos/:id - Delete voice memo
router.delete("/:id", deleteVoiceMemo);

export default router;