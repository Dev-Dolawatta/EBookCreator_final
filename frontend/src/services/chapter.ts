import axiosConfig from "./axiosConfig";

export const getBookChapters = async (bookId: string) => {
    const res = await axiosConfig.get(`/chapters/book/${bookId}`);
    return res.data;
}

export const getChapterById = async (id: string) => {
    const res = await axiosConfig.get(`/chapters/${id}`);
    return res.data;
}

export const createChapter = async (data: any) => {
    const res = await axiosConfig.post("/chapters", data);
    return res.data;
}

export const updateChapter = async (id: string, data: any) => {
    const res = await axiosConfig.put(`/chapters/${id}`, data);
    return res.data;
}

export const deleteChapter = async (id: string) => {
    const res = await axiosConfig.delete(`/chapters/${id}`);
    return res.data;
}
