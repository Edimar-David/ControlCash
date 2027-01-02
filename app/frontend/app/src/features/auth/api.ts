import { api } from "../../shared/lib/apiClient";

/** Contrato conferido no repositório em 02/01/2027. */
export type AuthenticatedUser = { id?: number; name: string; email?: string };
export type CurrentUser = { name: string };

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api<void>("/auth/register", { method: "POST", body: data }),

  verifyOtp: (data: { email: string; code: string }) =>
    api<AuthenticatedUser>("/otp/verify", { method: "POST", body: data }),

  login: (data: { email: string; password: string }) =>
    api<AuthenticatedUser>("/auth/login", { method: "POST", body: data }),

  forgotPassword: (email: string) =>
    api<void>("/auth/forgot-password", { method: "POST", body: { email } }),

  resetPassword: (data: { email: string; code: string; newPassword: string }) =>
    api<void>("/auth/reset-password", { method: "POST", body: data }),

  me: () => api<CurrentUser>("/auth/me"),

  logout: () => api<void>("/auth/logout", { method: "POST" }),
};
