import { io, Socket } from "socket.io-client";
import { auth } from "../config/firebase";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io({
      autoConnect: false,
    });
  }
  return socket;
}

export async function connectSocket(): Promise<void> {
  const s = getSocket();
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    s.auth = { token };
  }
  s.connect();
}

export function disconnectSocket(): void {
  socket?.disconnect();
}
