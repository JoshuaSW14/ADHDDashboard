/**
 * File Upload Middleware
 * Configures multer for handling audio file uploads with validation
 */

import multer from "multer";

/**
 * Configure multer for audio file uploads
 * Uses memory storage for processing before saving to disk
 */
export const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for audio files
  },
  fileFilter: (req, file, cb) => {
    // Define allowed audio MIME types
    const allowedMimes = [
      "audio/mpeg",
      "audio/wav", 
      "audio/ogg",
      "audio/mp4",
      "audio/webm",
      "audio/webm;codecs=opus", // Specific codec variant for browser recordings
    ];
    
    // Check if the mime type matches any allowed type (handles codec variants)
    const isAllowed = allowedMimes.some(mime => 
      file.mimetype === mime || file.mimetype.startsWith(mime.split(';')[0])
    );
    
    if (isAllowed) {
      cb(null, true);
    } else {
      console.log(`Rejected audio file with MIME type: ${file.mimetype}`);
      cb(new Error(`Invalid audio format: ${file.mimetype}. Allowed formats: ${allowedMimes.join(', ')}`));
    }
  },
});

/**
 * Middleware for single audio file upload
 * Use this for voice memo uploads
 */
export const singleAudioUpload = audioUpload.single("audio");