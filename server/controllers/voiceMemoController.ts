/**
 * Voice Memo Controller
 * Handles all voice memo related HTTP requests and business logic
 */

import type { Request, Response } from "express";
import { storage } from "../models/storage";
import { transcribeAudio, categorizeTranscription } from "../services/openai";
import { saveAudioFile, deleteAudioFile, validateAudioFile, getAudioDuration } from "../services/audioProcessor";
import { insertVoiceMemoSchema } from "@shared/schema";

/**
 * Create new voice memo with audio file upload
 * Handles file validation, storage, and optional AI processing
 */
export const createVoiceMemo = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    // Validate audio file format and content
    if (!validateAudioFile(req.file.buffer, req.file.originalname)) {
      return res.status(400).json({ error: "Invalid audio file format" });
    }

    // Save audio file to disk
    const audioPath = await saveAudioFile(req.file.buffer, req.file.originalname);
    const duration = await getAudioDuration(audioPath);

    // Create voice memo record in database
    const voiceMemo = await storage.createVoiceMemo({
      audioPath,
      transcription: null,
      category: null,
      processed: false,
      duration,
    });

    res.json(voiceMemo);
  } catch (error) {
    console.error("Error creating voice memo:", error);
    res.status(500).json({ error: "Failed to create voice memo" });
  }
};

/**
 * Process voice memo with AI transcription and categorization
 * Uses OpenAI Whisper for transcription and GPT for categorization
 */
export const processVoiceMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const voiceMemoId = parseInt(id);

    // Get the voice memo record
    const voiceMemo = await storage.getVoiceMemo(voiceMemoId);
    if (!voiceMemo) {
      return res.status(404).json({ error: "Voice memo not found" });
    }

    let transcription = "";
    let category = "general";
    let aiSuggestions: string[] = [];

    try {
      // Attempt AI transcription with OpenAI Whisper
      if (!voiceMemo.audioPath) {
        return res.status(400).json({ error: "No audio file available for transcription" });
      }

      const transcriptionResult = await transcribeAudio(voiceMemo.audioPath);
      transcription = typeof transcriptionResult === 'string' ? transcriptionResult : transcriptionResult.text;
      
      if (transcription.trim()) {
        // Categorize and get suggestions based on transcription
        const categorization = await categorizeTranscription(transcription);
        category = categorization.category;
        aiSuggestions = categorization.suggestions.map(s => s.action) || [];
      }
    } catch (error) {
      console.error("AI processing failed:", error);
      // Use browser-provided transcription if available
      if (req.body.browserTranscription) {
        transcription = req.body.browserTranscription;
        category = "general"; // Default category when AI fails
      }
    }

    // Update voice memo with processing results
    const updatedVoiceMemo = await storage.updateVoiceMemo(voiceMemoId, {
      transcription: transcription || "Transcription not available",
      category,
      processed: true,
    });

    res.json({
      voiceMemo: updatedVoiceMemo,
      aiSuggestions,
    });
  } catch (error) {
    console.error("Error processing voice memo:", error);
    res.status(500).json({ error: "Failed to process voice memo" });
  }
};

/**
 * Get all voice memos
 * Returns paginated list of voice memos ordered by creation date
 */
export const getVoiceMemos = async (req: Request, res: Response) => {
  try {
    const voiceMemos = await storage.getVoiceMemos();
    res.json(voiceMemos);
  } catch (error) {
    console.error("Error fetching voice memos:", error);
    res.status(500).json({ error: "Failed to fetch voice memos" });
  }
};

/**
 * Get specific voice memo by ID
 * Returns detailed voice memo information
 */
export const getVoiceMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const voiceMemoId = parseInt(id);

    const voiceMemo = await storage.getVoiceMemo(voiceMemoId);
    if (!voiceMemo) {
      return res.status(404).json({ error: "Voice memo not found" });
    }

    res.json(voiceMemo);
  } catch (error) {
    console.error("Error fetching voice memo:", error);
    res.status(500).json({ error: "Failed to fetch voice memo" });
  }
};

/**
 * Update voice memo
 * Allows updating transcription, category, and other metadata
 */
export const updateVoiceMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const voiceMemoId = parseInt(id);

    // Validate request body against schema
    const validatedData = insertVoiceMemoSchema.partial().parse(req.body);

    const updatedVoiceMemo = await storage.updateVoiceMemo(voiceMemoId, validatedData);
    res.json(updatedVoiceMemo);
  } catch (error) {
    console.error("Error updating voice memo:", error);
    res.status(500).json({ error: "Failed to update voice memo" });
  }
};

/**
 * Delete voice memo
 * Removes both database record and associated audio file
 */
export const deleteVoiceMemo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const voiceMemoId = parseInt(id);

    // Get voice memo to access audio file path
    const voiceMemo = await storage.getVoiceMemo(voiceMemoId);
    if (!voiceMemo) {
      return res.status(404).json({ error: "Voice memo not found" });
    }

    // Delete audio file from disk
    try {
      if (voiceMemo.audioPath) {
        await deleteAudioFile(voiceMemo.audioPath);
      }
    } catch (error) {
      console.warn("Could not delete audio file:", error);
      // Continue with database deletion even if file deletion fails
    }

    // Delete database record
    await storage.deleteVoiceMemo(voiceMemoId);

    res.json({ message: "Voice memo deleted successfully" });
  } catch (error) {
    console.error("Error deleting voice memo:", error);
    res.status(500).json({ error: "Failed to delete voice memo" });
  }
};