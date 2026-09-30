import api from "../api/api";

export interface DashboardResponse {
  latest_phq9: number | null;
  latest_gad7: number | null;
  latest_sleep_score: number | null;
  latest_stress_level: number | null;
  latest_exercise_score: number | null;
  latest_social_score: number | null;
  mood_summary: Record<string, number>;
}

export const getDashboard = async (): Promise<DashboardResponse> => {
  const response = await api.get("/dashboard");
  return response.data;
};