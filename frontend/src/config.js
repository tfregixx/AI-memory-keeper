const configuredApiUrl = import.meta.env.VITE_API_URL;

export const API_URL = (
  configuredApiUrl ||
  (import.meta.env.PROD
    ? "https://ai-memory-keeper.onrender.com"
    : "http://localhost:4000")
).replace(/\/$/, "");
