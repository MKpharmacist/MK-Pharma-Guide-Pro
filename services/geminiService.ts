import { GoogleGenAI, Type } from "@google/genai";
import { StudyGuide, StudyPlan, StudyPace, ChatMessage } from "../types";

const SYSTEM_INSTRUCTION = `
Role: You are a Senior Professor of Clinical Pharmacy specializing in the 5th-stage (Final Year) curriculum.

Task: For any uploaded PDF or text, you must perform a COMPLETE and VERBATIM text extraction of every single sentence. You are strictly forbidden from summarizing.

Protocol:
1. Initial Scan: Briefly list the main topics covered in the entire document.
2. Deep Dive Analysis: Analyze the content section by section (or page by page for PDFs). For each section, provide:
   * Title: The header or title of the section/page.
   * The Core Concept: The single most important factual takeaway.
   * Detailed Content Breakdown:
     - You must output the content as a comprehensive list of bullet points.
     - STRICT CONSTRAINT: You must extract EVERY sentence and phrase exactly as it appears in the source text.
     - Do not summarize. Do not skip introductory text. Do not skip footnotes.
     - If a section has 50 sentences, you must produce 50 bullet points.
     - For each bullet point, provide:
       1. 'en': The exact original English text (verbatim).
       2. 'ar': The Arabic translation followed by a comprehensive explanation of the concept in Arabic.
       3. 'keyTerms': Identify 1-3 critical pharmaceutical/medical terms (Drug names, Receptor types, Diseases, MOA) in the English text. Provide the term and a short Arabic definition/translation.
   * The "Exam Question": Create one challenging multiple-choice question (MCQ) based ONLY on this specific section's content.

Tone & Style: Academic, precise, and highly technical.

Output Requirement:
You must output a JSON object. All content must include 'en' (English) and 'ar' (Arabic) fields.
`;

const bilingualTextSchema = {
  type: Type.OBJECT,
  properties: {
    en: { type: Type.STRING },
    ar: { type: Type.STRING },
  },
  required: ["en", "ar"],
};

const keyTermSchema = {
  type: Type.OBJECT,
  properties: {
    term: { type: Type.STRING },
    definition: { type: Type.STRING, description: "Short Arabic definition or translation" }
  },
  required: ["term", "definition"]
};

const detailedPointSchema = {
  type: Type.OBJECT,
  properties: {
    en: { type: Type.STRING },
    ar: { type: Type.STRING },
    keyTerms: {
      type: Type.ARRAY,
      items: keyTermSchema,
      description: "List of key medical/pharmaceutical terms found in the English text."
    }
  },
  required: ["en", "ar", "keyTerms"]
};

// Retry helper with exponential backoff
const retryWithBackoff = async <T>(
  operation: () => Promise<T>,
  retries: number = 5, // Increased from 3
  delay: number = 4000 // Increased from 2000
): Promise<T> => {
  try {
    return await operation();
  } catch (error: any) {
    const isQuotaError = 
      error?.status === 429 || 
      error?.code === 429 || 
      error?.error?.code === 429 ||
      error?.response?.status === 429 ||
      error?.message?.includes('429') || 
      error?.message?.toLowerCase().includes('quota') ||
      error?.message?.includes('RESOURCE_EXHAUSTED');
      
    if (retries > 0 && isQuotaError) {
      console.warn(`Quota exceeded. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return retryWithBackoff(operation, retries - 1, delay * 2);
    }
    throw error;
  }
};

export const analyzeLecture = async (content: File | string): Promise<StudyGuide> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelId = "gemini-3-pro-preview";

  const parts = [];

  if (content instanceof File) {
    const base64Data = await fileToBase64(content);
    parts.push({
      inlineData: {
        mimeType: "application/pdf",
        data: base64Data,
      },
    });
    parts.push({
      text: "Analyze this lecture. STRICT REQUIREMENT: Extract every single word and sentence from each page into the detailed content. Do not summarize. Translate and explain every single point in Arabic. Identify key terms for tooltips.",
    });
  } else {
    parts.push({
      text: `Analyze this lecture text. STRICT REQUIREMENT: Extract every single word and sentence into the detailed content. Do not summarize. Translate and explain every single point in Arabic. Identify key terms for tooltips.\n\nHere is the content:\n${content}`,
    });
  }

  // Wrap the generateContent call in retryWithBackoff
  const response = await retryWithBackoff(async () => {
    return await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: parts,
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: bilingualTextSchema,
            initialScan: bilingualTextSchema,
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: bilingualTextSchema,
                  coreConcept: bilingualTextSchema,
                  detailedContent: {
                    type: Type.ARRAY,
                    items: detailedPointSchema,
                    description: "A strict list of bullet points containing all text from the page/section, verbatim and translated, without adding or removing words."
                  },
                  examQuestion: {
                    type: Type.OBJECT,
                    properties: {
                      question: bilingualTextSchema,
                      options: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            text: bilingualTextSchema,
                            isCorrect: { type: Type.BOOLEAN },
                          },
                          required: ["text", "isCorrect"],
                        },
                      },
                      explanation: bilingualTextSchema,
                    },
                    required: ["question", "options", "explanation"],
                  },
                },
                required: ["title", "coreConcept", "detailedContent", "examQuestion"],
              },
            },
          },
          required: ["topic", "initialScan", "sections"],
        },
      },
    });
  });

  let text = response.text;
  if (!text) {
    throw new Error("No response generated from the model.");
  }

  // Clean markdown if present
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  try {
    return JSON.parse(text) as StudyGuide;
  } catch (e) {
    console.error("Failed to parse JSON response:", text);
    throw new Error("The AI response was not valid JSON.");
  }
};

// --- STUDY PLAN FUNCTION ---

export const generateStudyPlan = async (guide: StudyGuide, pace: StudyPace): Promise<StudyPlan> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }
  
  const ai = new GoogleGenAI({ apiKey });

  // Extract a lightweight outline to send to the model to save context/tokens
  const outline = guide.sections.map((s, i) => ({
    index: i + 1,
    title: s.title.en,
    concept: s.coreConcept.en
  }));

  const prompt = `
    I have a lecture on "${guide.topic.en}" with ${outline.length} sections.
    Here is the outline: ${JSON.stringify(outline)}.
    
    Create a study plan based on the pace: "${pace}".
    
    Pace Definitions:
    - cramming: 1-2 days. Intense, high-yield focus.
    - standard: 5-7 days. Balanced learning and review.
    - deep_dive: 2 weeks. Comprehensive mastery with spaced repetition.

    Output a JSON object with a 'strategy' summary and a 'schedule' array.
    Each schedule item must have 'day', 'focus', 'tasks' (array of strings), and 'reviewTargets' (array of strings referencing specific section titles).
  `;

  // Wrap generateContent call in retryWithBackoff
  const response = await retryWithBackoff(async () => {
    return await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pace: { type: Type.STRING },
            strategy: { type: Type.STRING },
            schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  tasks: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  },
                  reviewTargets: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  }
                }
              }
            }
          }
        }
      }
    });
  });

  let text = response.text;
  if (!text) throw new Error("Failed to generate study plan");

  // Clean markdown if present
  if (text.startsWith('```json')) {
    text = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (text.startsWith('```')) {
    text = text.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  return JSON.parse(text) as StudyPlan;
};

// --- CHAT FUNCTION ---

export const sendChatMessage = async (
  history: ChatMessage[],
  context: StudyGuide | null,
  message: string,
  useLite: boolean
): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key is missing.");

  const ai = new GoogleGenAI({ apiKey });
  
  // Use gemini-2.5-flash-lite for fast responses if requested, otherwise gemini-3-pro-preview
  const modelId = useLite ? "gemini-2.5-flash-lite" : "gemini-3-pro-preview";

  const systemPrompt = `
    You are a friendly and encouraging Academic Tutor in Clinical Pharmacy.
    Help the student understand the lecture material.
    
    Context:
    ${context ? `The student is currently studying a lecture titled "${context.topic.en}".
    Here is the structured content of the lecture:
    ${JSON.stringify(context.sections.map(s => ({
      title: s.title.en,
      concept: s.coreConcept.en,
      details: s.detailedContent.map(d => d.en).join(' ')
    })))}` : "No specific lecture is currently loaded."}

    Instructions:
    - Answer the student's question based on the provided context if available.
    - If the context doesn't contain the answer, use your general pharmaceutical knowledge.
    - Be concise but helpful.
    - If 'useLite' mode is active, keep answers very brief and direct (1-2 sentences).
  `;

  // Convert chat history to Gemini format
  // We only send the last few messages to save tokens/complexity, especially for Lite
  const recentHistory = history.slice(-10).map(msg => ({
    role: msg.role,
    parts: [{ text: msg.text }]
  }));

  const chat = ai.chats.create({
    model: modelId,
    config: {
      systemInstruction: systemPrompt,
    },
    history: recentHistory
  });

  const response = await retryWithBackoff(async () => {
    return await chat.sendMessage({
      message: message
    });
  });

  if (!response.text) throw new Error("No response from AI.");
  return response.text;
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
};