import { Routes, Route } from "react-router-dom";

import LandingPage from "@/pages/LandingPage";
import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";

import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";

import ProtectedRoute from "@/routes/ProtectedRoute";

import DashboardPage from "@/pages/dashboard/DashboardPage";
import QuestionnairePage from "@/pages/questionnaire/QuestionnairePage";

import PHQ9Page from "@/pages/questionnaire/PHQ9Page";
import GAD7Page from "@/pages/questionnaire/GAD7Page";
import SleepPage from "@/pages/questionnaire/SleepPage";
import StressPage from "@/pages/questionnaire/StressPage";
import ExercisePage from "@/pages/questionnaire/ExercisePage";
import SocialPage from "@/pages/questionnaire/SocialPage";

import ChatPage from "@/pages/charbot/ChatPage";
import JournalPage from "@/pages/history/JournalPage";
import ProfilePage from "@/pages/profile/ProfilePage";
import EmotionPage from "@/pages/emotion/EmotionPage";
import EmotionHistoryPage from "@/pages/history/EmotionHistoryPage";

import EmergencyTrackingPage from "@/components/emergency/EmergencyTrackingPage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route
        path="/"
        element={<LandingPage />}
      />

      {/* Public emergency tracking link */}
      <Route
        path="/emergency/:token"
        element={<EmergencyTrackingPage />}
      />

      {/* Authentication */}
      <Route element={<AuthLayout />}>
        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />
      </Route>

      {/* Protected Application */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>

          <Route
            path="/dashboard"
            element={<DashboardPage />}
          />

          <Route
            path="/questionnaires"
            element={<QuestionnairePage />}
          />

          <Route
            path="/questionnaire/phq9"
            element={<PHQ9Page />}
          />

          <Route
            path="/questionnaire/gad7"
            element={<GAD7Page />}
          />

          <Route
            path="/questionnaire/sleep"
            element={<SleepPage />}
          />

          <Route
            path="/questionnaire/stress"
            element={<StressPage />}
          />

          <Route
            path="/questionnaire/exercise"
            element={<ExercisePage />}
          />

          <Route
            path="/questionnaire/social"
            element={<SocialPage />}
          />

          <Route
            path="/chat"
            element={<ChatPage />}
          />

          <Route
            path="/journal"
            element={<JournalPage />}
          />

          <Route
            path="/profile"
            element={<ProfilePage />}
          />

          <Route
            path="/emotion"
            element={<EmotionPage />}
          />

          <Route
            path="/emotion-history"
            element={<EmotionHistoryPage />}
          />

        </Route>
      </Route>
    </Routes>
  );
}