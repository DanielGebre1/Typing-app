import { io } from "socket.io-client";

// In development, Vite proxys /api, but socket.io connects differently.
// We'll connect directly to the backend port. 
// For production, this should use the correct domain.
const SOCKET_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:3000";

export const socket = io(SOCKET_URL, {
    autoConnect: false,
});
