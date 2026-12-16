import { dashboardClient } from './dashboardSource';

export const getDashboardSummary = async () => {
  return await dashboardClient().get('/dashboard/summary');
};

export const getDashboardAlerts = async () => {
  return await dashboardClient().get('/dashboard/alerts');
};
export const getMonthlyExpense = async () => {
  return await dashboardClient().get('/dashboard/monthly-expense');
};
export const getExpensesRaw = async () => {
  return await dashboardClient().get('/dashboard/expenses');
};
export const getFuelConsumptionRaw = async () => {
  return await dashboardClient().get('/dashboard/fuelrecords');
};
export const getMissionsRaw = async () => {
  return await dashboardClient().get('/dashboard/missions');
};
export const getMonthlyDistance = async () => {
  return await dashboardClient().get('/dashboard/missions');
};
export const getVehiclesDashboard = async () => {
  return await dashboardClient().get('/dashboard/vehicles');
};
export const getDriversDashboard = async () => {
  return await dashboardClient().get('/dashboard/drivers');
};
export const getExpenseDashborad = async () => {
  return await dashboardClient().get('/dashboard/expenseDashboard');
};
export const getMissionsDashboard = async () => {
  return await dashboardClient().get('/dashboard/missionDashboard');
};

export const getFuelRecoredDashboard = async () => {
  return await dashboardClient().get('/dashboard/fuelRecoredDashboard');
};
export const getServiceDashboard = async () => {
  return await dashboardClient().get('/dashboard/seviceDashboard');
};
export const getTrafficFinesRaw = async () => {
  return await dashboardClient().get('/dashboard/traffic-fines');
};
export const getComplianceAlerts = async () => {
  return await dashboardClient().get('/dashboard/compliance-alerts');
};
export const getLatestActivities = async (take = 20) => {
  return await dashboardClient().get('/dashboard/latest-activities', {
    params: { take },
  });
};
