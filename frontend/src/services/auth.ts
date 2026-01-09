import axiosConfig from "./axiosConfig";
import type { LoginResponse, RegisterResponse, User } from "../types/auth";

export const register = async (data: any) => {
    const res = await axiosConfig.post<RegisterResponse>("/auth/register", data);
    return res.data;
};

export const login = async (data: any) => {
    const res = await axiosConfig.post<LoginResponse>("/auth/login", data);
    return res.data;
};

export const getMyProfile = async () => {
    const res = await axiosConfig.get<{ data: User }>("/auth/me");
    return res.data;
};

export const refreshToken = async (token: string) => {
    const res = await axiosConfig.post<{ data: { accessToken: string } }>("/auth/refresh", { refreshToken: token });
    return res.data;
}
