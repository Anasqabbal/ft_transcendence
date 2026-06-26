

import { Server } from "socket.io";

import registerQueueHandlers from "./queuehandlers";
import { registerGameHandlers } from "./gamehandlers";
import { registerDisconnectHandlers } from "./disconnecthandlers";

export function registerSocketHandlers(io:Server) {


io.on("connection", (socket) => {

    registerQueueHandlers(socket, io);
    registerGameHandlers(io, socket);
    registerDisconnectHandlers(io, socket);  
  });
}