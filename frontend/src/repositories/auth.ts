import api from "../api/axios";

export interface Profile {
  first_name?: string;
  last_name?: string;
  profile_picture?: string;
}

export interface User {
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  profile_picture?: string;
  patient_profile?: Profile;
  psychiatrist_profile?: Profile;
  is_patient: boolean;
  is_psychiatrist: boolean;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  is_patient: boolean;
  is_psychiatrist: boolean;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
  confirm_password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  password: string;
  confirm_password: string;
}

export const authRepository = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>("auth/login/", { email, password }),
  logout: (refresh: string) => api.post("auth/logout/", { refresh }),
  getCurrentUser: () => api.get<User>("auth/me/"),
  changePassword: (data: ChangePasswordRequest) =>
    api.post<{ message: string }>("auth/change-password/", data),
  forgotPassword: (email: string) =>
    api.post<{ message: string }>("auth/forgot-password/", { email }),
  resetPassword: (uid: string, token: string, data: ResetPasswordRequest) =>
    api.post<{ message: string }>(`auth/reset-password/${uid}/${token}/`, data),
};
