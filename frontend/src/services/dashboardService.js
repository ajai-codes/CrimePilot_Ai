import { delay } from "./api";
import dashboardMock from "../assets/mock/dashboard.json";
import predictionMock from "../assets/mock/prediction.json";
import patrolMock from "../assets/mock/patrol.json";
import reportsMock from "../assets/mock/reports.json";

export const getDashboardStats = async () => {
  await delay(120);
  return {
    totalFIRs: dashboardMock.total_firs,
    openCases: dashboardMock.open_cases,
    chargesheetsFiled: dashboardMock.chargesheet_filed,
    highRiskAreas: dashboardMock.high_risk_areas,
    predictedNextWeek: dashboardMock.predicted_incidents_next_week
  };
};

export const getRecentActivities = async () => {
  await delay(100);
  return [...dashboardMock.recent_activities];
};

export const getPredictionsSummary = async () => {
  await delay(150);
  return { ...predictionMock };
};

export const getPatrolsSummary = async () => {
  await delay(150);
  return [...patrolMock];
};

export const getReportsSummary = async () => {
  await delay(100);
  return { ...reportsMock };
};
