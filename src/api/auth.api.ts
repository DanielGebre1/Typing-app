import api from "./axios";

export interface User {
  id: string;
  name: string;
  email: string;
  rating: number;
  totalRaces: number;
  wins: number;
  losses: number;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  code?: string;
}

export type AuthSuccessResponse = ApiSuccess<AuthResponse>;

export async function loginApi(email: string, password: string): Promise<AuthResponse> {
  const res = await api.post<AuthSuccessResponse>("/api/auth/login", { email, password });
  return res.data.data;
}

export async function registerApi(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await api.post<AuthSuccessResponse>("/api/auth/register", {
    name,
    email,
    password,
  });
  return res.data.data;
}

export async function fetchMeApi(): Promise<User> {
  const res = await api.get<ApiSuccess<User>>("/api/auth/me");
  return res.data.data;
}

export interface LeaderboardEntry {
  id: string;
  user: {
    id: string;
    name: string;
  };
  wpm: number;
  rawWpm: number;
  accuracy: number;
  duration: number;
  createdAt: string;
}

export async function fetchLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
  const res = await api.get<ApiSuccess<LeaderboardEntry[]>>(
    `/api/results/leaderboard`,
    {
      params: { limit },
    }
  );
  return res.data.data;
}

