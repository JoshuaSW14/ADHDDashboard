/**
 * Journal Controller
 * Handles all journal entry related HTTP requests and business logic
 */

import type { Request, Response } from "express";
import { storage } from "../models/storage";
import { generateJournalPrompt } from "../services/openai";
import { insertJournalEntrySchema } from "@shared/schema";

/**
 * Create a new journal entry
 * Validates input data and creates entry in database
 */
export const createJournalEntry = async (req: Request, res: Response) => {
  try {
    // Validate request body against schema
    const validatedData = insertJournalEntrySchema.parse(req.body);

    const entry = await storage.createJournalEntry({
      ...validatedData
    });

    res.status(201).json(entry);
  } catch (error) {
    console.error("Error creating journal entry:", error);
    if (typeof error === "object" && error !== null && "name" in error && (error as any).name === "ZodError") {
      return res.status(400).json({ error: "Invalid journal entry data", details: (error as any).errors });
    }
    res.status(500).json({ error: "Failed to create journal entry" });
  }
};

/**
 * Get all journal entries
 * Returns list of entries ordered by creation date
 */
export const getJournalEntries = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    let entries;
    if (startDate && endDate) {
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      entries = await storage.getJournalEntriesByDateRange(start, end);
    } else {
      entries = await storage.getJournalEntries();
    }

    res.json(entries);
  } catch (error) {
    console.error("Error fetching journal entries:", error);
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
};

/**
 * Get specific journal entry by ID
 * Returns detailed entry information
 */
export const getJournalEntry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const entryId = parseInt(id);

    const entry = await storage.getJournalEntry(entryId);
    if (!entry) {
      return res.status(404).json({ error: "Journal entry not found" });
    }

    res.json(entry);
  } catch (error) {
    console.error("Error fetching journal entry:", error);
    res.status(500).json({ error: "Failed to fetch journal entry" });
  }
};

/**
 * Update journal entry
 * Allows partial updates to entry properties
 */
export const updateJournalEntry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const entryId = parseInt(id);

    // Validate request body against partial schema
    const validatedData = insertJournalEntrySchema.partial().parse(req.body);

    const updatedEntry = await storage.updateJournalEntry(entryId, validatedData as any);
    res.json(updatedEntry);
  } catch (error) {
    console.error("Error updating journal entry:", error);
    if (typeof error === "object" && error !== null && "name" in error && (error as any).name === "ZodError") {
      return res.status(400).json({ error: "Invalid journal entry data", details: (error as any).errors });
    }
    res.status(500).json({ error: "Failed to update journal entry" });
  }
};

/**
 * Delete journal entry
 * Removes entry from database
 */
export const deleteJournalEntry = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const entryId = parseInt(id);

    // Check if entry exists
    const entry = await storage.getJournalEntry(entryId);
    if (!entry) {
      return res.status(404).json({ error: "Journal entry not found" });
    }

    await storage.deleteJournalEntry(entryId);
    res.json({ message: "Journal entry deleted successfully" });
  } catch (error) {
    console.error("Error deleting journal entry:", error);
    res.status(500).json({ error: "Failed to delete journal entry" });
  }
};

/**
 * Generate a daily journal prompt using AI
 * Returns a personalized prompt based on user activity
 */
export const getDailyPrompt = async (req: Request, res: Response) => {
  try {
    let prompt = "What are you grateful for right now?"; // Default fallback prompt

    try {
      // Attempt to generate AI-powered prompt
      const generated = await generateJournalPrompt();
      prompt = generated.prompt;
    } catch (error) {
      console.error("Error generating journal prompt:", error);
      // Use fallback prompt when AI service is unavailable
    }

    res.json({ prompt });
  } catch (error) {
    console.error("Error getting daily prompt:", error);
    res.status(500).json({ error: "Failed to get daily prompt" });
  }
};