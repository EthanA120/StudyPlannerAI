import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

/**
 * Generates a structured study plan using Google Gemini API.
 * @param {string} courseName - Name of the course
 * @param {string} goal - User's study goal
 * @param {number} availableHours - Positive number of available hours
 * @returns {Promise<Array<{title: string, description: string, estimatedHours: number}>>}
 */
export const generateGeminiStudyPlan = async (courseName, goal, availableHours) => {
  if (!ai) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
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

  const maxRetries = 2;
  let response;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });
      break; // Success, exit the loop
    } catch (err) {
      const isTemporaryUnavailable = err?.status === 503 || err?.message?.includes("503");

      if (isTemporaryUnavailable && attempt < maxRetries) {
        // Wait 1.5 seconds before retrying
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      throw err;
    }
  }

  const rawContent = response.text;
  if (!rawContent) {
    throw new Error("Empty response received from Gemini AI service.");
  }

  let parsed;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error("Gemini AI service returned invalid JSON.");
  }

  if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
    throw new Error("Gemini AI service returned an unexpected format.");
  }

  // Validate and sanitize each suggested task
  return parsed.tasks.map((item) => {
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const description = typeof item.description === "string" ? item.description.trim() : "";
    const estimatedHours = Number(item.estimatedHours);

    if (!title || !Number.isFinite(estimatedHours) || estimatedHours <= 0) {
      throw new Error("Gemini AI service returned invalid task fields.");
    }

    return { title, description, estimatedHours };
  });
};