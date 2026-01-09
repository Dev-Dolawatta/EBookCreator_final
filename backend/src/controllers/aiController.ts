import { Request, Response } from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

export const generateOutline = async (req: Request, res: Response) => {
    try {
        if (!GEMINI_API_KEY) {
            return res.status(500).json({ message: "AI service is not configured. Please set GEMINI_API_KEY environment variable." });
        }

        const { title, description } = req.body;

        const prompt = `Generate a chapter outline for an eBook titled "${title}". Description: "${description}". Return ONLY a JSON array of chapter titles, like ["Chapter 1: Intro", "Chapter 2: ..."]. Do not include markdown code blocks.`;

        const aiResponse = await axios.post(
            `${GEMINI_URL}?key=${GEMINI_API_KEY}`,
            {
                contents: [{ parts: [{ text: prompt }] }],
            }
        );

        const generatedText = aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text;

        // Attempt to parse JSON
        let chapters = [];
        try {
            // Clean up potential markdown code blocks if the prompt instruction fails
            const cleanText = generatedText.replace(/```json/g, "").replace(/```/g, "").trim();
            chapters = JSON.parse(cleanText);
        } catch (e) {
            // Fallback: split by newlines if JSON parsing fails
            chapters = generatedText.split("\n").filter((line: string) => line.trim().length > 0);
        }

        if (!chapters || chapters.length === 0) {
            return res.status(500).json({ message: "AI generated empty outline. Please try again." });
        }

        res.status(200).json({ data: chapters });
    } catch (error: any) {
        console.error("AI Error:", error.response?.data || error.message);
        
        // Provide more specific error messages
        if (error.response?.status === 400) {
            return res.status(400).json({ message: "Invalid request. Please check your input." });
        }
        if (error.response?.status === 401 || error.response?.status === 403) {
            return res.status(500).json({ message: "AI API authentication failed. Please check your API key configuration." });
        }
        if (error.response?.status === 429) {
            return res.status(500).json({ message: "Rate limit exceeded. Please try again in a moment." });
        }
        
        res.status(500).json({ 
            message: error.response?.data?.error?.message || "AI generation failed. Please try again." 
        });
    }
};

export const generateChapterContent = async (req: Request, res: Response) => {
    try {
        if (!GEMINI_API_KEY) {
            return res.status(500).json({ message: "AI service is not configured. Please set GEMINI_API_KEY environment variable." });
        }

        const { chapterTitle, bookTitle, previousContext } = req.body;

        if (!chapterTitle || !bookTitle) {
            return res.status(400).json({ message: "Chapter title and book title are required" });
        }

        // Build a more sophisticated prompt
        let prompt = `You are an expert book author. Write a comprehensive and engaging chapter for an eBook.

Book Title: "${bookTitle}"
Chapter Title: "${chapterTitle}"

`;

        if (previousContext && previousContext.trim().length > 0) {
            prompt += `Here is the existing content from this chapter for context (continue from where it left off):\n\n"${previousContext}"\n\n`;
        } else {
            prompt += `This is a new chapter. Write complete content from the beginning.\n\n`;
        }

        prompt += `Instructions:
- Write the chapter content in Markdown format
- Use proper headings (##, ###) to structure the content
- Make it engaging, well-written, and informative
- Ensure the content is at least 500-1000 words
- Use paragraphs, lists, and formatting as appropriate
- Write in a professional but accessible tone
- Make the chapter flow naturally and connect to the book's overall theme
- Include practical examples, explanations, or narratives as appropriate for the topic

Now write the chapter content:`;

        const aiResponse = await axios.post(
            `${GEMINI_URL}?key=${GEMINI_API_KEY}`,
            {
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.8,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 4096,
                },
            }
        );

        const content = aiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!content || content.trim().length === 0) {
            return res.status(500).json({ message: "AI generated empty content. Please try again." });
        }

        // Clean up the content (remove any markdown code blocks if AI wrapped it)
        let cleanedContent = content.trim();
        if (cleanedContent.startsWith('```')) {
            cleanedContent = cleanedContent.replace(/^```[\w]*\n?/, '').replace(/\n?```$/, '').trim();
        }

        res.status(200).json({ data: cleanedContent });

    } catch (error: any) {
        console.error("AI Error:", error.response?.data || error.message);
        
        // Provide more specific error messages
        if (error.response?.status === 400) {
            return res.status(400).json({ message: "Invalid request. Please check your input." });
        }
        if (error.response?.status === 401 || error.response?.status === 403) {
            return res.status(500).json({ message: "AI API authentication failed. Please check your API key configuration." });
        }
        if (error.response?.status === 429) {
            return res.status(500).json({ message: "Rate limit exceeded. Please try again in a moment." });
        }
        
        res.status(500).json({ 
            message: error.response?.data?.error?.message || "AI generation failed. Please try again." 
        });
    }
}
