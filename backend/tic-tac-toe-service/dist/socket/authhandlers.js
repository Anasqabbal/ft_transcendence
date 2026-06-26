"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerAuthHandlers;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const cookie_1 = __importDefault(require("cookie"));
const vault_1 = require("../utils/vault");
function registerAuthHandlers(io) {
    io.use(async (socket, next) => {
        try {
            const cookies = cookie_1.default.parse(socket.handshake.headers.cookie || '');
            const token = cookies.token;
            if (!token)
                return next(new Error('Not authenticated'));
            const secret = await (0, vault_1.getJwtSecretFromVault)();
            const user = jsonwebtoken_1.default.verify(token, secret);
            socket.data.user = {
                id: user.user_id,
                username: user.username,
                avatar: user.avatar ?? null,
            };
            console.log("JWT verified for socket:", socket.id, "user:", user);
            next();
        }
        catch (error) {
            next(new Error('Invalid or expired token'));
        }
    });
}
//# sourceMappingURL=authhandlers.js.map