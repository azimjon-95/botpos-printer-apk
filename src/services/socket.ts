// src/services/socket.ts — Socket.IO singleton
import { io, Socket } from "socket.io-client";
import type { Sale } from "../types";

let socket: Socket | null = null;

export function getSocket(): Socket | null { return socket; }

export function connectSocket(
  serverUrl: string,
  shopId:    string,
  onConnect:    () => void,
  onDisconnect: () => void,
  onSale:       (sale: Sale) => void,
): () => void {
  // Eski ulanishni yop
  socket?.disconnect();

  socket = io(serverUrl, {
    transports:        ["websocket"],
    reconnection:      true,
    reconnectionDelay: 3000,
    timeout:           5000,
  });

  socket.on("connect", () => {
    socket!.emit("join:shop", shopId);
    onConnect();
  });

  socket.on("disconnect", onDisconnect);

  socket.on("print:receipt", (data: Sale) => {
    onSale(data);
  });

  return () => socket?.disconnect();
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
