/**
 * Task Routes
 * Defines HTTP routes for task management operations
 */

import { Router } from "express";
import { 
  createTask, 
  getTasks, 
  getTask, 
  updateTask, 
  deleteTask, 
  getTaskStats 
} from "../controllers/taskController";

const router = Router();

// POST /api/tasks - Create new task
router.post("/", createTask);

// GET /api/tasks - Get all tasks (with optional category filter)
router.get("/", getTasks);

// GET /api/tasks/stats - Get task completion statistics
router.get("/stats", getTaskStats);

// GET /api/tasks/:id - Get specific task
router.get("/:id", getTask);

// PATCH /api/tasks/:id - Update task
router.patch("/:id", updateTask);

// DELETE /api/tasks/:id - Delete task
router.delete("/:id", deleteTask);

export default router;