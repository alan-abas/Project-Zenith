// frontend/src/services/api.js
// One place for the backend address. Every page uses this file.
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

export default api;