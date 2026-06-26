"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameServer = void 0;
const socket_io_1 = require("socket.io");
const http_1 = require("http");
const express_1 = __importDefault(require("express"));
const authhandlers_1 = __importDefault(require("./socket/authhandlers"));
const gamePublisher_1 = require("./config/gamePublisher");
const rabbitmq_1 = require("./config/rabbitmq");
const logger_1 = require("./utils/logger");
const disconnectHandler_1 = require("./disconnectHandler");
class roomsProps {
    roomID;
    opponent;
    constructor(roomID, opponent) {
        this.roomID = roomID;
        this.opponent = opponent;
    }
    getRoomID() { return this.roomID; }
    getOpponent(userid) {
        if (this.opponent && userid !== this.opponent.playerId) {
            return this.opponent;
        }
        return undefined;
    }
    setRoomID(id) {
        this.roomID = id;
    }
    setOpponent(opponent) {
        this.opponent = opponent;
    }
}
class GameServer {
    io;
    waitingPlayers = [];
    activeSessions = new Map();
    usersPros = new Map();
    rooms = new Map();
    activeGames = new Map();
    createRoomPops(roomID, opponent) {
        const roomProps = new roomsProps(roomID, opponent);
        roomProps.setOpponent(opponent);
        return roomProps;
    }
    getRoomProps(userID) {
        return this.rooms.get(userID);
    }
    DeleteRoom(userId) {
        this.rooms.delete(userId);
    }
    Add_Or_Edit_OpponentToThisUserInThisRoom(userId, room) {
        this.rooms.set(userId, room);
    }
    getRoomForUser(userId) {
        const roomProps = this.rooms.get(userId);
        return roomProps ? roomProps.getRoomID() : undefined;
    }
    getOpponentForUserFromAttachedRoom(userId) {
        const roomProps = this.rooms.get(userId);
        return roomProps ? roomProps.getOpponent(userId) : undefined;
    }
    getUsersProps(playerID) {
        return this.usersPros.get(playerID);
    }
    SetUsersProps(playerID, playerProps) {
        this.usersPros.set(playerID, playerProps);
    }
    SetActiveGames(roomID, board) {
        this.activeGames.set(roomID, board);
    }
    GetActiveGames(roomID) {
        return this.activeGames.get(roomID);
    }
    DeleteGame(roomID) {
        this.activeGames.delete(roomID);
    }
    constructor(port) {
        const app = (0, express_1.default)();
        const httpServer = (0, http_1.createServer)(app);
        this.io = new socket_io_1.Server(httpServer, {
            path: '/tictactoe-socket/',
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        (0, authhandlers_1.default)(this.io);
        this.setupSocketEvents();
        try {
            AsyncRabbitMQ().then(() => {
                logger_1.logger.info("Tic-tac-toe service started", { port });
                logger_1.logger.info("RabbitMQ connected");
            });
        }
        catch (error) {
            logger_1.logger.error("RabbitMQ failed to connect", { error: error.message });
        }
        httpServer.listen(port, "0.0.0.0", () => {
            logger_1.logger.info("Tic-Tac-Toe server listening", { port });
        });
    }
    setupSocketEvents() {
        this.io.on('connection', (socket) => {
            logger_1.logger.info("Socket connected", { socketId: socket.id, userId: socket.data.user?.id });
            const user = socket.data.user;
            socket.on('join_game', (data) => {
                this.handlePlayerJoin(socket, data);
            });
            socket.on('check_status', (data) => {
                const userId = user.id;
                if (!userId)
                    return;
                if (this.activeSessions.get(userId)) {
                    data.type = 'AlreadyInGame';
                    if (data.Player)
                        data.Player.playerStatus = 'AlreadyInGame';
                    socket.emit('AlreadyInGame', data);
                    return;
                }
                const roomId = this.getRoomForUser(userId);
                if (roomId) {
                    this.addSession(userId, socket.id);
                    socket.join(roomId);
                    const playerProps = this.getUsersProps(userId);
                    const itsOpponent = this.getOpponentForUserFromAttachedRoom(userId);
                    if (playerProps && itsOpponent) {
                        let currentBoard = this.activeGames.get(roomId);
                        data.Player = { ...playerProps };
                        data.roomId = roomId;
                        data.Oponent = { ...itsOpponent };
                        data.board = currentBoard ? [...currentBoard] : Array(9).fill(null);
                        data.type = 'game_start';
                        data.message = 'resume game';
                        data.gameState = true;
                        socket.emit('game_start', data);
                        const opponentSession = this.activeSessions.get(itsOpponent.playerId);
                        if (opponentSession) {
                            let OpponentToSent = {
                                ...data,
                                Oponent: { ...data.Player },
                                Player: { ...data.Oponent }
                            };
                            this.io.to(opponentSession).emit("game_start", OpponentToSent);
                        }
                    }
                }
            });
            socket.on('make_move', (data) => {
                let roomId = data.roomId;
                if (data.Player) {
                    data.Player.playerId = user.id;
                    data.Player.playerName = user.username;
                    data.Player.imgUrl = user.avatar;
                }
                const moveIndex = data.index;
                const senderId = data.Player?.playerId;
                if (!roomId || !senderId || moveIndex === undefined || moveIndex === null) {
                    return;
                }
                const opponent = this.getOpponentForUserFromAttachedRoom(senderId);
                if (!opponent) {
                    return;
                }
                let serverBoard = this.activeGames.get(roomId);
                if (!serverBoard) {
                    serverBoard = data.board || Array(9).fill(undefined);
                    this.activeGames.set(roomId, serverBoard);
                }
                if (serverBoard[moveIndex] !== null)
                    return;
                const senderSymbol = data.Player?.symbol;
                serverBoard[moveIndex] = senderSymbol;
                const winnerSymbol = this.checkWinner(serverBoard);
                let message = "Game in progress";
                let winner = null;
                let type = winnerSymbol ? "gameDone" : "make_move";
                let gameState = true;
                const senderProps = this.usersPros.get(senderId) || data.Player;
                const opponentProps = this.usersPros.get(opponent.playerId) || data.Oponent;
                senderProps.playerStatus = "AlreadyInGame";
                opponentProps.playerStatus = "AlreadyInGame";
                if (winnerSymbol) {
                    winner = winnerSymbol;
                    message = (winnerSymbol === 'Draw') ? "It's a Draw" : `Winner is ${winnerSymbol}`;
                    if (senderProps && opponentProps) {
                        senderProps.gamesPlayed++;
                        opponentProps.gamesPlayed++;
                        if (winnerSymbol === 'Draw') {
                            senderProps.gamesTied++;
                            opponentProps.gamesTied++;
                        }
                        else if (winnerSymbol === senderSymbol) {
                            senderProps.gamesWon++;
                            opponentProps.gamesLost++;
                        }
                        else {
                            opponentProps.gamesWon++;
                            senderProps.gamesLost++;
                        }
                        gameState = false;
                    }
                    if (winnerSymbol !== 'Draw') {
                        (0, gamePublisher_1.publishGameFinished)(Number(roomId), (opponentProps?.symbol === winnerSymbol ? Number(opponentProps?.playerId) : Number(senderProps?.playerId)), [Number(opponentProps?.playerId), Number(senderProps?.playerId)]);
                    }
                    this.rooms.delete(senderProps?.playerId);
                    this.rooms.delete(opponentProps?.playerId);
                    this.activeGames.delete(data.roomId);
                    roomId = undefined;
                    senderProps.playerStatus = "idle";
                    opponentProps.playerStatus = "idle";
                }
                else {
                    senderProps && (senderProps.ItsMyturn = !(senderProps.ItsMyturn) || undefined);
                    opponentProps && (opponentProps.ItsMyturn = !(opponentProps.ItsMyturn) || undefined);
                }
                const payloadForSender = {
                    type: type,
                    roomId: roomId,
                    board: serverBoard,
                    index: moveIndex,
                    Player: senderProps,
                    Oponent: opponentProps,
                    winner: winner,
                    message: message,
                    gameState: gameState
                };
                const payloadForOpponent = {
                    type: type,
                    roomId: roomId,
                    board: serverBoard,
                    index: moveIndex,
                    Player: opponentProps,
                    Oponent: senderProps,
                    winner: winner,
                    message: message,
                    gameState: gameState
                };
                this.usersPros.set(senderProps?.playerId, senderProps);
                this.usersPros.set(opponentProps?.playerId, opponentProps);
                const opponentSocketId = this.activeSessions.get(opponent.playerId);
                if (opponentSocketId) {
                    this.io.to(opponentSocketId).emit("make_move", payloadForOpponent);
                }
                socket.emit("make_move", payloadForSender);
            });
            socket.on('cancel_search', (data) => {
                const userId = data.Player?.playerId;
                if (userId) {
                    this.waitingPlayers = this.waitingPlayers.filter(p => p.id !== userId);
                    this.DeleteRoom(userId);
                    this.removeSession(socket.id);
                    let Player = this.getUsersProps(data.Player?.playerId);
                    if (Player)
                        Player.playerStatus = "online";
                    this.SetUsersProps(Player?.playerId, Player);
                    this.usersPros.delete(Player?.playerId);
                    socket.emit("search_canceled");
                }
            });
            socket.on('disconnect', () => {
                const userId = this.removeSession(socket.id);
                const roomId = this.getRoomForUser(userId);
                if (userId) {
                    const room = this.getRoomProps(userId);
                    if (room) {
                        let opponents = this.getOpponentForUserFromAttachedRoom(userId);
                        if (opponents) {
                            let sessionID = this.activeSessions.get(opponents.playerId);
                            const disconnectedPlayer = this.getUsersProps(userId);
                            const currentRoomId = room.getRoomID();
                            if (sessionID && disconnectedPlayer && currentRoomId) {
                                (0, disconnectHandler_1.handlePlayerDisconnectAndAwardWin)(disconnectedPlayer, opponents, currentRoomId, sessionID, socket, this);
                                return;
                            }
                            else if (sessionID) {
                                socket.to(sessionID).emit("opponent_disconnected", {
                                    type: "opponent_disconnected",
                                    message: "Your opponent left before the match fully began."
                                });
                                return;
                            }
                            const roomId = this.getRoomForUser(opponents.playerId);
                            if (roomId)
                                this.DeleteRoom(opponents.playerId);
                        }
                        let roomID = room.getRoomID();
                        if (roomID) {
                            this.DeleteGame(roomID);
                        }
                        this.DeleteRoom(userId);
                    }
                }
                this.handleDisconnect(socket);
            });
        });
    }
    addSession(userId, socketId) {
        this.activeSessions.set(userId, socketId);
    }
    GetSessionUserId(socketId) {
        for (const [userId, sid] of this.activeSessions.entries()) {
            if (sid === socketId) {
                this.activeSessions.delete(userId);
                return userId;
            }
        }
        return undefined;
    }
    removeSession(socketId) {
        for (const [userId, sid] of this.activeSessions.entries()) {
            if (sid === socketId) {
                this.activeSessions.delete(userId);
                return userId;
            }
        }
        return undefined;
    }
    handlePlayerJoin(socket, data) {
        data.Player = data.Player || {};
        data.Oponent = data.Oponent || {};
        const user = socket.data.user;
        if (data.Player) {
            data.Player.playerId = user.id;
            data.Player.playerName = user.username;
            data.Player.imgUrl = user.avatar;
        }
        const newPlayerSession = {
            socketId: socket.id,
            socket: socket,
            name: data.Player.playerName,
            id: data.Player.playerId,
        };
        data.Player.playerId = data.Player.playerId;
        if (this.activeSessions.get(data.Player.playerId)) {
            let Player = this.getUsersProps(data.Player.playerId);
            if (Player.playerStatus === "AlreadyInQueue") {
                socket.emit('AlreadyInQueue', data);
                return;
            }
            else if (Player.playerStatus === "AlreadyInGame") {
                socket.emit('AlreadyInGame', data);
                return;
            }
        }
        else
            this.addSession(data.Player.playerId, socket.id);
        if (this.waitingPlayers.length === 0) {
            const roomId = `room${Date.now()}`;
            if (this.getRoomForUser(data.Player.playerId) === undefined) {
                this.Add_Or_Edit_OpponentToThisUserInThisRoom(data.Player.playerId, this.createRoomPops(roomId, undefined));
                data.roomId = roomId;
            }
            else {
                data.roomId = this.getRoomForUser(data.Player.playerId);
                const itsOpponent = this.getOpponentForUserFromAttachedRoom(data.Player.playerId);
                if (itsOpponent) {
                    const opponentSession = this.activeSessions.get(itsOpponent.playerId);
                    if (opponentSession) {
                        let skip = false;
                        let currentBoard = this.activeGames.get(data.roomId);
                        if (this.waitingPlayers.findIndex(p => p.id === itsOpponent.playerId) !== -1)
                            skip = true;
                        if (!skip) {
                            data.type = 'game_start';
                            data.message = 'resume game';
                            data.Oponent = { ...itsOpponent };
                            data.gameState = true;
                            data.board = [...(currentBoard || Array(9).fill(null))];
                            data.Player.ItsMyturn = !(data.Oponent.ItsMyturn);
                            data.Player.symbol = data.Oponent.symbol === 'X' ? 'O' : 'X';
                            data.Player.playerStatus = "AlreadyInGame";
                            let OpponentToSent = {
                                ...data,
                                Oponent: { ...data.Player },
                                Player: { ...data.Oponent }
                            };
                            this.SetUsersProps(data.Player?.playerId, data.Player);
                            this.SetUsersProps(data.Oponent?.playerId, data.Oponent);
                            socket.to(opponentSession).emit("game_start", OpponentToSent);
                            socket.emit("game_start", data);
                            return;
                        }
                    }
                    this.rooms.delete(data.Player.playerId);
                }
            }
            this.waitingPlayers.push(newPlayerSession);
            data.type = 'waiting';
            data.Player.playerStatus = "AlreadyInQueue";
            data.Player.ItsMyturn = true;
            data.Player.symbol = 'X';
            data.gameState = false;
            data.message = 'searching for opponent';
            this.SetUsersProps(data.Player?.playerId, data.Player);
            socket.emit("waiting", data);
        }
        else {
            let waitingOpponentPlayerObj;
            let WaitingOpponentSession;
            let OpponentToSent;
            if (this.getRoomForUser(data.Player.playerId)) {
                data.roomId = this.getRoomForUser(data.Player.playerId);
                const itsOpponent = this.getOpponentForUserFromAttachedRoom(data.Player.playerId);
                if (itsOpponent) {
                    const opponentSession = this.activeSessions.get(itsOpponent.playerId);
                    if (opponentSession) {
                        let skip = false;
                        if (this.waitingPlayers.findIndex(p => p.id === itsOpponent.playerId) !== -1)
                            skip = true;
                        if (!skip) {
                            data.type = 'game_start';
                            data.message = 'resume game';
                            data.Oponent = { ...itsOpponent };
                            data.gameState = true;
                            data.board = [...this.activeGames.get(data.roomId)];
                            data.Player.ItsMyturn = !(data.Oponent.ItsMyturn);
                            data.Player.symbol = data.Oponent.symbol === 'X' ? 'O' : 'X';
                            data.Player.playerStatus = "AlreadyInGame";
                            data.Oponent.playerStatus = "AlreadyInGame";
                            let OpponentToSent = {
                                ...data,
                                Oponent: { ...data.Player },
                                Player: { ...data.Oponent }
                            };
                            this.SetUsersProps(data.Player.playerId, data.Player);
                            this.SetUsersProps(data.Oponent.playerId, data.Oponent);
                            socket.to(opponentSession).emit("game_start", OpponentToSent);
                            socket.emit("game_start", data);
                            return;
                        }
                    }
                    this.rooms.delete(data.Player.playerId);
                }
            }
            else {
                WaitingOpponentSession = this.waitingPlayers.shift();
                this.usersPros.set(data.Player.playerId, data.Player);
                const waitingroomID = this.getRoomForUser(WaitingOpponentSession.id);
                waitingOpponentPlayerObj = this.usersPros.get(WaitingOpponentSession.id);
                this.Add_Or_Edit_OpponentToThisUserInThisRoom(data.Player.playerId, this.createRoomPops(waitingroomID, waitingOpponentPlayerObj));
                this.Add_Or_Edit_OpponentToThisUserInThisRoom(waitingOpponentPlayerObj.playerId, this.createRoomPops(waitingroomID, data.Player));
                data.Oponent = waitingOpponentPlayerObj;
                data.type = 'game_start';
                data.message = "Game Started";
                data.roomId = waitingroomID;
                data.gameState = true;
                data.Player.ItsMyturn = !(data.Oponent.ItsMyturn);
                data.Player.symbol = 'O';
                data.Player.playerStatus = "AlreadyInGame";
                data.Oponent.playerStatus = "AlreadyInGame";
                OpponentToSent = { ...data };
                OpponentToSent.Player = data.Oponent;
                OpponentToSent.Oponent = data.Player;
                OpponentToSent.Player.ItsMyturn = (data.Oponent.ItsMyturn);
                OpponentToSent.Oponent.ItsMyturn = (data.Player.ItsMyturn);
                this.SetUsersProps(data.Player.playerId, data.Player);
                this.SetUsersProps(data.Oponent.playerId, data.Oponent);
                socket.emit("game_start", data);
                WaitingOpponentSession.socket.emit("game_start", OpponentToSent);
                socket.join(data.roomId);
                WaitingOpponentSession.socket.join(data.roomId);
            }
        }
    }
    handleDisconnect(socket) {
        const userid = this.removeSession(socket.id);
        this.waitingPlayers = this.waitingPlayers.filter(p => p.socketId !== socket.id);
        logger_1.logger.info("Socket disconnected", { userId: userid });
    }
    checkWinner(board) {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        for (const [a, b, c] of lines) {
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a];
            }
        }
        if (!board.includes(null))
            return 'Draw';
        return null;
    }
}
exports.GameServer = GameServer;
async function AsyncRabbitMQ() {
    await (0, rabbitmq_1.connectRabbitMQ)();
}
const PORT = parseInt(process.env.PORT || '3003', 10);
const server = new GameServer(PORT);
//# sourceMappingURL=server.js.map