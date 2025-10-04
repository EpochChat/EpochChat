import { Socket } from "socket.io";
import { io } from "..";
import { AuthUser } from "../utils/authLoader";

export class SocketManager {
    public userSockets: Map<string, Socket> = new Map();

    constructor() {
        process.stdout.write("SocketManager: ");

        io.on('connection', async (socket) => {
            const userId = socket.handshake.auth.token;

            const user = await AuthUser(userId);
            if (!user) return socket.disconnect(true);
            else {
                (socket.data as EpochChat.Backend.SocketData).auth = user;
            }

            this.userSockets.set(user.User.Id, socket);
        });

        process.stdout.write("OK \n");
    }
}