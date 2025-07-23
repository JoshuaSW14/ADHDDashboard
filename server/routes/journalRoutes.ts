/**
 * Journal Routes
 * Defines HTTP routes for journal entry operations
 */

import { Router } from "express";
import { 
  createJournalEntry, 
  getJournalEntries, 
  getJournalEntry, 
  updateJournalEntry, 
  deleteJournalEntry,
  getDailyPrompt
} from "../controllers/journalController";

const router = Router();

// POST /api/journal-entries - Create new journal entry
router.post("/", createJournalEntry);

// GET /api/journal-entries - Get all journal entries (with optional date range)
router.get("/", getJournalEntries);

// GET /api/journal-entries/:id - Get specific journal entry
router.get("/:id", getJournalEntry);

// PATCH /api/journal-entries/:id - Update journal entry
router.patch("/:id", updateJournalEntry);

// DELETE /api/journal-entries/:id - Delete journal entry
router.delete("/:id", deleteJournalEntry);

// GET /api/journal-prompt - Get daily journal prompt
router.get("/prompt", getDailyPrompt);

export default router;