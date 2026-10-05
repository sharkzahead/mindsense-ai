
import api from "@/services/api/api";

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  id: number;
  full_name: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export const register = async (
  data: RegisterRequest,
): Promise<RegisterResponse> => {
  const response = await api.post(
    "/auth/register",
    data,
  );

  return response.data;
};

export const login = async (
  data: LoginRequest,
): Promise<LoginResponse> => {
  const formData = new URLSearchParams();

  formData.append(
    "username",
    data.email,
  );

  formData.append(
    "password",
    data.password,
  );

  const response = await api.post<LoginResponse>(
    "/auth/login",
    formData,
    {
      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },
    },
  );

  // ========================================================
  // SAVE ACCESS TOKEN
  // ========================================================

  const accessToken =
    response.data.access_token;

  localStorage.setItem(
  "token",
  accessToken,
  );

  console.log(
    "Access token saved:",
    accessToken ? "YES" : "NO",
  );

  return response.data;
};
