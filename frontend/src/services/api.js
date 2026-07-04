import axios from "axios";

// BASE API CONFIGURATION

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// DASHBOARD APIs

export const getDashboardSummary = () => {
  return API.get("/dashboard-summary");
};


export const getMonthlySales = () => {
  return API.get("/monthly-sales");
};


export const getSalesTrend = () => {
  return API.get("/sales-trend");
};


export const getTopProducts = () => {
  return API.get("/top-products");
};


// PRODUCT ANALYTICS APIs

export const getProductPerformance = () => {
  return API.get("/product-performance");
};


export const getCategoryPerformance = () => {
  return API.get("/category-performance");
};

// DOCTOR ANALYTICS APIS

export const getDoctorPerformance = () => {
  return API.get("/doctor-performance");
};


export const getTopDoctors = () => {
  return API.get("/top-doctors");
};

// HOSPITAL ANALYTICS APIs

export const getHospitalPerformance = () => {
  return API.get("/hospital-performance");
};


export const getTopHospitals = () => {
  return API.get("/top-hospitals");
};

// TERRITORY ANALYTICS APIs

export const getTerritoryPerformance = () => {
  return API.get("/territory-performance");
};


export const getRegionPerformance = () => {
  return API.get("/region-performance");
};


// MARKETING CAMPAIGN APIs

export const getCampaignPerformance = () => {
  return API.get("/campaign-performance");
};


export const getCampaignROI = () => {
  return API.get("/campaign-roi");
};


// FORECAST APIs

export const getSalesForecast = () => {
  return API.get("/forecast");
};


export const generateForecast = (payload) => {
  return API.post("/forecast", payload);
};

// HEALTH CHECK

export const checkBackendHealth = () => {
  return API.get("/");
};


// DEFAULT EXPORT

export default API;