const productionApiUrl = "https://taskflow-apms.onrender.com/api";

// Local Vite sessions use the local Express server by default. Set
// VITE_API_URL when a different API endpoint is required.
export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : productionApiUrl);
