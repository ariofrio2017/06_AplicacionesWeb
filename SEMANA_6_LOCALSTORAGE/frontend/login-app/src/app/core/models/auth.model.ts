export interface LoginPayload {
  username: string;
  password: string;
}

export interface SessionInfo {
  isAuthenticated: boolean;
  username: string;
  role: string;
  expiresAt?: string | null;
}
