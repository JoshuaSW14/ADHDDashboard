/**
 * Task Controller
 * Handles all task-related HTTP requests and business logic
 */

import type { Request, Response } from "express";
import { storage } from "../models/storage";
import { insertTaskSchema } from "@shared/schema";

/**
 * Create a new task
 * Validates input data and creates task in database
 */
export const createTask = async (req: Request, res: Response) => {
  try {
    // Validate request body against schema
    const validatedData = insertTaskSchema.parse(req.body);

    const task = await storage.createTask({
      ...validatedData,
      createdAt: new Date(),
      completedAt: null, // Set to null initially
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    if (typeof error === "object" && error !== null && "name" in error && (error as any).name === "ZodError") {
      return res.status(400).json({ error: "Invalid task data", details: (error as any).errors });
    }
    res.status(500).json({ error: "Failed to create task" });
  }
};

/**
 * Get all tasks
 * Returns list of tasks ordered by creation date
 */
export const getTasks = async (req: Request, res: Response) => {
  try {
    const { category } = req.query;

    let tasks;
    if (category && typeof category === "string") {
      tasks = await storage.getTasksByCategory(category);
    } else {
      tasks = await storage.getTasks();
    }

    res.json(tasks);
  } catch (error) {
    console.error("Error fetching tasks:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
};

/**
 * Get specific task by ID
 * Returns detailed task information
 */
export const getTask = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);

    const task = await storage.getTask(taskId);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    console.error("Error fetching task:", error);
    res.status(500).json({ error: "Failed to fetch task" });
  }
};

/**
 * Update task
 * Allows partial updates to task properties
 */
export const updateTask = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);

    // Validate request body against partial schema
    const validatedData = insertTaskSchema.partial().parse(req.body);

    // Handle completion status changes
    if ('completed' in validatedData) {
      if (validatedData.completed) {
        validatedData.completedAt = new Date();
      } else {
        validatedData.completedAt = null;
      }
    }

    const updatedTask = await storage.updateTask(taskId, validatedData as any);
    res.json(updatedTask);
  } catch (error) {
    console.error("Error updating task:", error);
    if (typeof error === "object" && error !== null && "name" in error && (error as any).name === "ZodError") {
      return res.status(400).json({ error: "Invalid task data", details: (error as any).errors });
    }
    res.status(500).json({ error: "Failed to update task" });
  }
};

/**
 * Delete task
 * Removes task from database
 */
export const deleteTask = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const taskId = parseInt(id);

    // Check if task exists
    const task = await storage.getTask(taskId);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    await storage.deleteTask(taskId);
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
};

/**
 * Get task completion statistics
 * Returns analytics data for tasks within a date range
 */
export const getTaskStats = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: "Start date and end date are required" });
    }

    const start = new Date(startDate as string);
    const end = new Date(endDate as string);

    const completedCount = await storage.getCompletedTasksCount(start, end);

    res.json({
      completedTasks: completedCount,
      period: {
        startDate: start,
        endDate: end,
      },
    });
  } catch (error) {
    console.error("Error fetching task stats:", error);
    res.status(500).json({ error: "Failed to fetch task statistics" });
  }
};