import axiosConfig from "./axiosConfig";

export const generateOutline = async (title: string, description: string) => {
    const res = await axiosConfig.post("/ai/generate-outline", { title, description });
    return res.data;
}

export const generateContent = async (chapterTitle: string, bookTitle: string, previousContext: string) => {
    const res = await axiosConfig.post("/ai/generate-content", { chapterTitle, bookTitle, previousContext });
    return res.data;
}
