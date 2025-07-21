import fs from "fs";
import path from "path";
import { promisify } from "util";

const writeFile = promisify(fs.writeFile);
const unlink = promisify(fs.unlink);

/**
 * Save uploaded audio file to disk
 * @param buffer - Audio file buffer
 * @param originalName - Original filename
 * @returns File path where audio is saved
 */
export async function saveAudioFile(buffer: Buffer, originalName: string): Promise<string> {
  try {
    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), "uploads", "audio");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const extension = path.extname(originalName) || ".wav";
    const filename = `voice_memo_${timestamp}${extension}`;
    const filePath = path.join(uploadsDir, filename);

    // Save file to disk
    await writeFile(filePath, buffer);
    
    return filePath;
  } catch (error) {
    console.error("Error saving audio file:", error);
    throw new Error("Failed to save audio file: " + (error as Error).message);
  }
}

/**
 * Delete audio file from disk
 * @param filePath - Path to the audio file
 */
export async function deleteAudioFile(filePath: string): Promise<void> {
  try {
    if (fs.existsSync(filePath)) {
      await unlink(filePath);
    }
  } catch (error) {
    console.error("Error deleting audio file:", error);
    // Don't throw error for cleanup operations
  }
}

/**
 * Get audio file duration (placeholder - would need audio processing library)
 * @param filePath - Path to the audio file
 * @returns Duration in seconds
 */
export async function getAudioDuration(filePath: string): Promise<number> {
  try {
    // This is a placeholder implementation
    // In a real app, you would use a library like ffprobe or node-ffmpeg
    const stats = fs.statSync(filePath);
    // Rough estimation: assume 1KB = 1 second of audio (very rough approximation)
    return Math.round(stats.size / 1024);
  } catch (error) {
    console.error("Error getting audio duration:", error);
    return 0;
  }
}

/**
 * Validate audio file format
 * @param buffer - Audio file buffer
 * @param filename - Original filename
 * @returns true if valid audio format
 */
export function validateAudioFile(buffer: Buffer, filename: string): boolean {
  const allowedExtensions = [".mp3", ".wav", ".ogg", ".m4a", ".webm"];
  const extension = path.extname(filename).toLowerCase();
  
  if (!allowedExtensions.includes(extension)) {
    return false;
  }

  // Basic file header validation
  const header = buffer.slice(0, 4);
  
  // Check for common audio file signatures
  if (extension === ".mp3" && (buffer[0] === 0xFF && (buffer[1] & 0xE0) === 0xE0)) {
    return true; // MP3
  }
  if (extension === ".wav" && header.toString() === "RIFF") {
    return true; // WAV
  }
  if (extension === ".ogg" && header.toString() === "OggS") {
    return true; // OGG
  }
  
  // For other formats, just trust the extension for now
  return true;
}
