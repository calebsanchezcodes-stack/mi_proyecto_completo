import axios from "axios";

// Creamos la instancia de Axios con la URL base de tu backend
const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL,
});

export default api;
