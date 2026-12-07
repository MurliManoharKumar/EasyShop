import axios from "axios";

// Browser requests use the current origin.
// Server-side requests use the configured application API URL.
const baseURL =
  typeof window !== "undefined"
    ? `${window.location.origin}/api`
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

// HTTP-only authentication cookies are sent automatically by the browser.
// Never attempt to read them through document.cookie.
export const axiosInstance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

const fetchData = {
  get: async (url: string, params = {}) => {
    try {
      return await axiosInstance.get(url, { params });
    } catch (error) {
      console.error("Error fetching data:", error);
      throw error;
    }
  },

  post: async (url: string, data = {}) => {
    try {
      return await axiosInstance.post(url, data);
    } catch (error) {
      console.error("Error posting data:", error);
      throw error;
    }
  },
};

export default fetchData;
