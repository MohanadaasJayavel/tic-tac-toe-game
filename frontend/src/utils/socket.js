import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:4000";

export const socket = io(SOCKET_URL, {
  transports: ["websocket"],
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

socket.on("connect", () => {
  console.log("✅ Connected to backend socket:", socket.id);
});
