import OpenAI from "openai";
import dotenv from "dotenv";
import { generateMockStudyPlan } from "./mockAiService.js";
import { generateGeminiStudyPlan } from "./geminiService.js";

dotenv.config();

const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

/**
 * Generates a structured study plan using OpenAI API (or mock data in dev mode).
 * @param {string} courseName - Name of the course
 * @param {string} goal - User's study goal
 * @param {number} availableHours - Positive number of available hours
 * @returns {Promise<Array<{title: string, description: string, estimatedHours: number}>>}
 */
export const generateStudyPlan = async (courseName, goal, availableHours) => {
  // Use mock data during development if enabled in .env
  if (process.env.USE_MOCK_AI === "true") {
    return generateMockStudyPlan(courseName, goal, availableHours);
  }

  if (process.env.USE_GEMINI_AI === "true") {
    return await generateGeminiStudyPlan(courseName, goal, availableHours);
  }

  if (!openai) {
    throw new Error("OPENAI_API_KEY is not configured on the server.");
  }

  const prompt = `
You are an expert study planner assistant.
Create a concise, ordered study plan for the course "${courseName}".
Study goal: "${goal}".
Total available time: ${availableHours} hours.

Rules:
1. Return ONLY a valid JSON object with a single key named "tasks", whose value is an array of study step objects.
2. Each object must have exactly these keys:
   - "title" (string): short, clear task title.
   - "description" (string): brief explanation of what to do.
   - "estimatedHours" (number): positive number of hours for this step.
3. The sum of all "estimatedHours" must be less than or equal to ${availableHours}.
4. Order the array in the recommended sequence of work.
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "You always respond with valid JSON matching the requested schema.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.5,
  });

  const rawContent = response.choices?.[0]?.message?.content;
  if (!rawContent) {
    throw new Error("Empty response received from AI service.");
  }

  let parsed;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error("AI service returned invalid JSON.");
  }

  if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
    throw new Error("AI service returned an unexpected format.");
  }

  // Validate and sanitize each suggested task
  const sanitizedTasks = parsed.tasks.map((item) => {
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const description = typeof item.description === "string" ? item.description.trim() : "";
    const estimatedHours = Number(item.estimatedHours);

    if (!title || !Number.isFinite(estimatedHours) || estimatedHours <= 0) {
      throw new Error("AI service returned invalid task fields.");
    }

    return {
      title,
      description,
      estimatedHours,
    };
  });

  return sanitizedTasks;
};