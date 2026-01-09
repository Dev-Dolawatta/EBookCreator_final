import axiosConfig from "./axiosConfig";

export const createBook = async (formData: FormData) => {
    // Content-Type: multipart/form-data will be set automatically by browser/axios when passing FormData
    const res = await axiosConfig.post("/books", formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return res.data;
}

export const getMyBooks = async () => {
    const res = await axiosConfig.get("/books/my-books");
    return res.data;
}

export const getBookById = async (id: string) => {
    const res = await axiosConfig.get(`/books/${id}`);
    return res.data;
}

export const deleteBook = async (id: string) => {
    const res = await axiosConfig.delete(`/books/${id}`);
    return res.data;
}
