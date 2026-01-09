export const Role = {
    ADMIN: "ADMIN",
    AUTHOR: "AUTHOR",
    READER: "READER",
} as const;

export type Role = typeof Role[keyof typeof Role];

export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    roles: Role[];
}

export interface LoginResponse {
    message: string;
    data: {
        accessToken: string;
        refreshToken: string;
        user: User;
    };
}

export interface RegisterResponse {
    message: string;
    data: {
        id: string;
        email: string;
        roles: Role[];
    };
}
