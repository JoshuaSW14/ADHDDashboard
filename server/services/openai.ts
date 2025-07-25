import OpenAI from "openai";
import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

//#region Cache for journal prompts
const cacheFilePath = path.join(__dirname, "../../cache/journalPrompt.json");

function loadFromDisk(): { date: string; prompt: string; emoji: string } | null {
  if (fs.existsSync(cacheFilePath)) {
    const data = fs.readFileSync(cacheFilePath, "utf-8");
    return JSON.parse(data);
  }
  return null;
}

function saveToDisk(prompt: string, emoji: string, date: string) {
  const cacheData = { prompt, emoji, date };
  fs.writeFileSync(cacheFilePath, JSON.stringify(cacheData, null, 2), "utf-8");
}
//#endregion

if (!process.env.OPENAI_API_KEY) {
  console.error("OpenAI API key not found. Please set OPENAI_API_KEY environment variable.");
}

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || ""
});

console.log("OpenAI initialized with API key:", process.env.OPENAI_API_KEY ? "✓ Present" : "✗ Missing");

/**
 * Transcribe audio file using OpenAI Whisper
 * @param audioFilePath - Path to the audio file
 * @returns Transcription text and duration
 */
export async function transcribeAudio(audioFilePath: string): Promise<{ text: string }> {
  try {
    const audioReadStream = fs.createReadStream(audioFilePath);
    console.log("Using AI to transcribe audio file:", audioFilePath);
    const transcription = await openai.audio.transcriptions.create({
      file: audioReadStream,
      model: "gpt-4o-transcribe",
    });

    console.log("Transcription result:", transcription);
    return {
      text: transcription.text,
    };
  } catch (error: any) {
    console.error("Error transcribing audio:", error);
    
    // Handle quota exceeded - return null to indicate we should use browser transcription
    if (error?.code === 'insufficient_quota' || error?.status === 429) {
      console.log("OpenAI quota exceeded, will use browser-based transcription fallback");
      return {
        text: "" // Signal that we need browser-based transcription
      };
    }
    
    throw new Error("Failed to transcribe audio: " + (error as Error).message);
  }
}

/**
 * Categorize transcribed text using GPT-4o
 * @param text - The transcribed text to categorize
 * @returns Category and confidence score
 */
export async function categorizeTranscription(text: string): Promise<{
  category: "task" | "idea" | "update" | "thought";
  confidence: number;
  suggestions: Array<{ action: string; description: string }>;
}> {
  try {
    console.log("Using AI to categorize transcription:", text);
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `You are an AI assistant that categorizes voice memo transcriptions for an ADHD-friendly productivity app. 
          
          Analyze the text and categorize it as one of:
          - "task": Actionable items, to-dos, reminders
          - "idea": Creative thoughts, brainstorming, future possibilities
          - "update": Progress reports, status updates, completed items
          - "thought": General reflections, feelings, observations
          
          Also provide actionable suggestions based on the content. Respond with JSON in this exact format:
          {
            "category": "task|idea|update|thought",
            "confidence": 0.0-1.0,
            "suggestions": [
              {
                "action": "create_task|add_idea|update_progress|save_thought",
                "description": "Brief description of the suggested action"
              }
            ]
          }`,
        },
        {
          role: "user",
          content: `Categorize this transcription: "${text}"`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    console.log("Categorization result:", result);
    
    return {
      category: result.category || "thought",
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      suggestions: result.suggestions || [],
    };
  } catch (error: any) {
    console.error("Error categorizing transcription:", error);
    
    // Log specific quota errors but continue with intelligent fallback
    if (error?.code === 'insufficient_quota' || error?.status === 429) {
      console.log("OpenAI quota exceeded for categorization, using intelligent fallback");
      
      // Simple keyword-based categorization as fallback
      const lowerText = text.toLowerCase();
      let category: "task" | "idea" | "update" | "thought" = "thought";
      
      if (lowerText.includes("need to") || lowerText.includes("should") || lowerText.includes("reminder") || lowerText.includes("todo")) {
        category = "task";
      } else if (lowerText.includes("idea") || lowerText.includes("maybe") || lowerText.includes("what if")) {
        category = "idea";
      } else if (lowerText.includes("completed") || lowerText.includes("finished") || lowerText.includes("done")) {
        category = "update";
      }
      
      return {
        category,
        confidence: 0.7,
        suggestions: [
          {
            action: category === "task" ? "create_task" : "save_thought",
            description: `Convert this ${category} into an actionable item`
          }
        ]
      };
    }
    
    // Fallback categorization for other errors
    return {
      category: "thought" as const,
      confidence: 0.5,
      suggestions: [
        {
          action: "save_thought",
          description: "Save this as a general thought"
        }
      ]
    };
  }
}

/**
 * Generate AI insights based on user patterns
 * @param data - User activity data
 * @returns AI-generated insights and suggestions
 */
export async function generateInsights(data: {
  recentVoiceMemos: Array<{ transcription: string; category: string; createdAt: Date }>;
  tasks: Array<{ title: string; completed: boolean; createdAt: Date; completedAt?: Date | null }>;
  journalEntries: Array<{ content: string; mood?: string; createdAt: Date }>;
}): Promise<Array<{
  type: "pattern" | "suggestion" | "alert";
  title: string;
  description: string;
  priority: "low" | "medium" | "high";
  actionType?: "create_task" | "reschedule" | "archive";
  relatedData?: Record<string, any>;
}>> {
  try {
    console.log("Generating AI insights with data:", JSON.stringify(data, null, 2));
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `You are an AI productivity coach for people with ADHD. Analyze user activity patterns and provide helpful insights.
          
          Look for:
          - Repeated mentions of topics/tasks that might need prioritization
          - Tasks that have been idle for too long
          - Productivity patterns and peak performance times
          - Mood patterns from journal entries
          - Opportunities for better task management
          
          Generate 1-3 actionable insights. Respond with JSON in this format:
          {
            "insights": [
              {
                "type": "pattern|suggestion|alert",
                "title": "Brief title",
                "description": "Helpful description with actionable advice",
                "priority": "low|medium|high",
                "actionType": "create_task|reschedule|archive", // optional
                "relatedData": {} // optional additional context
              }
            ]
          }`,
        },
        {
          role: "user",
          content: JSON.stringify(data, null, 2),
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.insights || [];
  } catch (error: any) {
    console.error("Error generating insights:", error);
    
    // Handle quota exceeded specifically
    if (error?.code === 'insufficient_quota') {
      throw new Error("OpenAI quota exceeded. Please check your billing plan at https://platform.openai.com/account/billing");
    }
    
    throw new Error("Failed to generate insights: " + (error as Error).message);
  }
}

/**
 * Generate daily journal prompts
 * @returns A personalized journal prompt
 */
export async function generateJournalPrompt(): Promise<{ prompt: string; emoji: string }> {
  const today = new Date().toISOString().split("T")[0];
  const cache = loadFromDisk();

  if (cache && cache.date === today) {
    return { prompt: cache.prompt, emoji: cache.emoji };
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `Generate a brief, ADHD-friendly journal prompt that encourages positive reflection. 
          The prompt should be:
          - Short and focused (1-2 sentences max)
          - Positive and encouraging
          - Easy to answer
          - Focused on achievements, gratitude, or self-awareness
          
          Respond with JSON:
          {
            "prompt": "Your journal prompt here",
            "emoji": "A single relevant emoji"
          }`,
        },
        {
          role: "user",
          content: "Generate a daily journal prompt for today.",
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    saveToDisk(result.prompt, result.emoji, today);
    console.log("Generated journal prompt:", result);
    return {
      prompt: result.prompt || "What's one thing that went well today?",
      emoji: result.emoji || "✨",
    };
  } catch (error) {
    console.error("Error generating journal prompt:", error);
    // Fallback prompts
    const fallbackPrompts = [
      { prompt: "What's one win from today?", emoji: "🎉" },
      { prompt: "What made you smile today?", emoji: "😊" },
      { prompt: "What are you grateful for right now?", emoji: "🙏" },
      { prompt: "What did you learn about yourself today?", emoji: "🌟" },
      { prompt: "What small accomplishment are you proud of?", emoji: "💪" },
    ];
    return fallbackPrompts[Math.floor(Math.random() * fallbackPrompts.length)];
  }
}
