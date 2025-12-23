/**
 * Common type definitions for the application
 */

export interface User {
    id: string;
    email: string;
    name: string;
    avatar?: string;
    createdAt: Date;
}

export interface ApiResponse<T> {
    data?: T;
    error?: string;
    message?: string;
}

export type Status = "idle" | "loading" | "success" | "error";
