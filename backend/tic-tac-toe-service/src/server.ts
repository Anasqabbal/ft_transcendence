import { Server, Socket } from "socket.io";
import { createServer } from "http";
import express from "express";

import registerAuthHandlers from "./socket/authhandlers";

import { publishGameFinished } from "./config/gamePublisher"
import { connectRabbitMQ } from "./config/rabbitmq"
import { logger } from "./utils/logger";
import { handlePlayerDisconnectAndAwardWin } from "./disconnectHandler";

import { gamePros, playerPros } from './types';
import { GamePayloadSchema, GamePayload } from './schemas';
import { logger as zodLogger } from './utils/logger';

function validatePayload(raw: unknown, event: string): GamePayload | null {
    const result = GamePayloadSchema.safeParse(raw);
    if (!result.success) {
        zodLogger.warn(`[INCOMING] Invalid payload on '${event}'`, {
            errors: result.error.flatten(),
            rawPayload: raw
        });
        return null;
    }
    return result.data;
}

interface PlayerSession {
    socketId: string;
    socket: Socket;
    name: string;
    id: string;
}

class roomsProps {
    private roomID: string | undefined;
    private opponent: playerPros | undefined;

    constructor(roomID: string, opponent: playerPros | undefined) {
        this.roomID = roomID;
        this.opponent = opponent;
    }

    getRoomID(): string | undefined { return this.roomID; }

    getOpponent(userid: string): playerPros | undefined {
        if (this.opponent && userid !== this.opponent.playerId) {
            return this.opponent;
        }
        return undefined;
    }

    setRoomID(id: string) {
        this.roomID = id;
    }

    setOpponent(opponent: playerPros | undefined) {
        this.opponent = opponent;
    }
}

export class GameServer {
    private io: Server;
    private waitingPlayers: PlayerSession[] = [];


    private activeSessions: Map<string, string> = new Map();
    private usersPros: Map<string, playerPros> = new Map();


    private rooms: Map<string, roomsProps> = new Map();
    private activeGames: Map<string, (string | null)[]> = new Map();


    public createRoomPops(roomID: string, opponent: (playerPros | undefined)): roomsProps {
        const roomProps = new roomsProps(roomID, opponent);
        roomProps.setOpponent(opponent);
        return roomProps;
    }

    public getRoomProps(userID: string): roomsProps | undefined {
        return this.rooms.get(userID);
    }

    public DeleteRoom(userId: string): void {
        this.rooms.delete(userId);
    }

    public Add_Or_Edit_OpponentToThisUserInThisRoom(userId: string, room: roomsProps): void {
        this.rooms.set(userId, room);
    }

    public getRoomForUser(userId: string): (string | undefined) {
        const roomProps = this.rooms.get(userId);
        return roomProps ? roomProps.getRoomID() : undefined;
    }

    public getOpponentForUserFromAttachedRoom(userId: string): (playerPros | undefined) {
        const roomProps = this.rooms.get(userId);
        return roomProps ? roomProps.getOpponent(userId) : undefined;
    }

    public getUsersProps(playerID: string): (playerPros | undefined) {
        return this.usersPros.get(playerID);
    }
    public SetUsersProps(playerID: string, playerProps: playerPros): (void) {
        this.usersPros.set(playerID, playerProps!);
    }

    public SetActiveGames(roomID: string, board: (string | null)[]) {
        this.activeGames.set(roomID, board);
    }
    public GetActiveGames(roomID: string): (((string | null)[]) | undefined) {
        return this.activeGames.get(roomID);
    }

    public DeleteGame(roomID: string) {
        this.activeGames.delete(roomID!);
    }

    constructor(port: number) {
        const app = express();
        const httpServer = createServer(app);

        this.io = new Server(httpServer, {
            path: '/tictactoe-socket/',
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });

        registerAuthHandlers(this.io);

        this.setupSocketEvents();

        try {
            AsyncRabbitMQ().then(() => {
                logger.info("Tic-tac-toe service started", { port });
                logger.info("RabbitMQ connected");
            });
        }
        catch (error: any) {
            logger.error("RabbitMQ failed to connect", { error: error.message });
        }

        httpServer.listen(port, "0.0.0.0", () => {
            logger.info("Tic-Tac-Toe server listening", { port });
        });
    }

    private setupSocketEvents(): void {

        this.io.on('connection', (socket: Socket) => {
            logger.info("Socket connected", { socketId: socket.id, userId: socket.data.user?.id });

            const user = socket.data.user;
            socket.on('join_game', (raw: unknown) => {
                const data = validatePayload(raw, 'join_game');
                if (!data) return;
                this.handlePlayerJoin(socket, data);
            });

            socket.on('check_status', (raw: unknown) => {
                const data = validatePayload(raw, 'check_status');
                if (!data) return;
                const userId = user.id!;
                if (!userId) return;

                if (this.activeSessions.get(userId)) {
                    data.type = 'AlreadyInGame';
                    if (data.Player) data.Player.playerStatus = 'AlreadyInGame';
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

                        const opponentSession = this.activeSessions.get(itsOpponent.playerId!);
                        if (opponentSession) {
                            let OpponentToSent: gamePros = {
                                ...data,
                                Oponent: { ...data.Player! },
                                Player: { ...data.Oponent! }
                            };
                            this.io.to(opponentSession).emit("game_start", OpponentToSent);
                        }
                    }
                }
            });

            socket.on('make_move', (raw: unknown) => {
                const data = validatePayload(raw, 'make_move');
                if (!data) return;

                let roomId: (string | undefined) = data.roomId;

                if (data.Player) {
                    data.Player.playerId = String(user.id);
                    data.Player.playerName = user.username!;
                    data.Player.imgUrl = user.avatar!;
                }

                const moveIndex = data.index;
                const senderId = data.Player?.playerId;

                // senderId and moveIndex are optional in the schema because they are
                // not always present in every event type. Guard here for the make_move
                // specific game-state requirement before accessing the room map.
                if (!senderId || moveIndex === undefined) return;

                const opponent = this.getOpponentForUserFromAttachedRoom(senderId);
                if (!opponent) {
                    return;
                }

                let serverBoard: (string | null)[] = this.activeGames.get(roomId!) ?? data.board ?? Array(9).fill(null);

                if (!this.activeGames.has(roomId!)) {
                    this.activeGames.set(roomId!, serverBoard);
                }

                if (serverBoard[moveIndex] !== null) return;

                const senderSymbol = data.Player?.symbol!;
                serverBoard[moveIndex] = senderSymbol;

                const winnerSymbol = this.checkWinner(serverBoard);
                let message: string = "Game in progress";
                let winner: 'X' | 'O' | 'Draw' | null = null;
                let type: 'make_move' | 'gameDone' = winnerSymbol ? "gameDone" : "make_move";
                let gameState: boolean = true;

                const senderProps = this.usersPros.get(senderId) || data.Player;
                const opponentProps = this.usersPros.get(opponent.playerId!) || data.Oponent;

                senderProps!.playerStatus = "AlreadyInGame";
                opponentProps!.playerStatus = "AlreadyInGame";

                if (winnerSymbol) {
                    winner = winnerSymbol as 'X' | 'O' | 'Draw';
                    message = (winnerSymbol === 'Draw') ? "It's a Draw" : `Winner is ${winnerSymbol}`;

                    if (senderProps && opponentProps) {
                        senderProps.gamesPlayed = (senderProps.gamesPlayed ?? 0) + 1;
                        opponentProps.gamesPlayed = (opponentProps.gamesPlayed ?? 0) + 1;

                        if (winnerSymbol === 'Draw') {
                            senderProps.gamesTied = (senderProps.gamesTied ?? 0) + 1;
                            opponentProps.gamesTied = (opponentProps.gamesTied ?? 0) + 1;
                        } else if (winnerSymbol === senderSymbol) {
                            senderProps.gamesWon = (senderProps.gamesWon ?? 0) + 1;
                            opponentProps.gamesLost = (opponentProps.gamesLost ?? 0) + 1;
                        } else {
                            opponentProps.gamesWon = (opponentProps.gamesWon ?? 0) + 1;
                            senderProps.gamesLost = (senderProps.gamesLost ?? 0) + 1;
                        }
                        gameState = false;
                    }


                    if (winnerSymbol !== 'Draw') {
                        publishGameFinished(Number(roomId),
                            (opponentProps?.symbol === winnerSymbol ? Number(opponentProps?.playerId!) : Number(senderProps?.playerId!)),
                            [Number(opponentProps?.playerId!), Number(senderProps?.playerId!)]);
                    }

                    this.rooms.delete(senderProps?.playerId!);
                    this.rooms.delete(opponentProps?.playerId!);
                    this.activeGames.delete(data.roomId!);

                    roomId = undefined;

                    senderProps!.playerStatus = "idle";
                    opponentProps!.playerStatus = "idle";

                }
                else {
                    senderProps && (senderProps.ItsMyturn = !(senderProps.ItsMyturn!) || undefined);
                    opponentProps && (opponentProps.ItsMyturn = !(opponentProps.ItsMyturn!) || undefined);
                }

                const payloadForSender: gamePros = {
                    type: type,
                    roomId: roomId,
                    board: serverBoard,
                    index: moveIndex,
                    Player: senderProps!,
                    Oponent: opponentProps!,
                    winner: winner,
                    message: message,
                    gameState: gameState
                };

                const payloadForOpponent: gamePros = {
                    type: type,
                    roomId: roomId,
                    board: serverBoard,
                    index: moveIndex,
                    Player: opponentProps ?? undefined,
                    Oponent: senderProps,
                    winner: winner,
                    message: message,
                    gameState: gameState
                };

                this.usersPros.set(senderProps?.playerId!, senderProps!);
                this.usersPros.set(opponentProps?.playerId!, opponentProps!);

                const opponentSocketId = this.activeSessions.get(opponent.playerId!);
                if (opponentSocketId) {
                    this.io.to(opponentSocketId).emit("make_move", payloadForOpponent);
                }
                socket.emit("make_move", payloadForSender);
            });
            socket.on('cancel_search', (raw: unknown) => {
                const data = validatePayload(raw, 'cancel_search');
                if (!data) return;

                const userId = String(user?.id);
                if (userId) {
                    this.waitingPlayers = this.waitingPlayers.filter(p => String(p.id) !== userId);
                    this.DeleteRoom(userId);
                    this.activeSessions.delete(userId);

                    let player = this.getUsersProps(userId);
                    if (player) {
                        player.playerStatus = "online";
                        this.SetUsersProps(userId, player);
                    }

                    socket.emit("search_canceled", {
                        type: "search_canceled",
                        Player: player
                    });
                }
            });

            socket.on('disconnect', () => {
                const userId: string | undefined = this.removeSession(socket.id);
                const roomId: string = this.getRoomForUser(userId!)!;
                if (userId) {

                    const room: (roomsProps | undefined) = this.getRoomProps(userId);
                    if (room) {
                        let opponents: playerPros | undefined = this.getOpponentForUserFromAttachedRoom(userId);
                        if (opponents) {
                            let sessionID: (string | undefined) = this.activeSessions.get(opponents.playerId!);

                            const disconnectedPlayer = this.getUsersProps(userId);
                            const currentRoomId = room.getRoomID();

                            if (sessionID && disconnectedPlayer && currentRoomId) {
                                handlePlayerDisconnectAndAwardWin(
                                    disconnectedPlayer,
                                    opponents,
                                    currentRoomId,
                                    sessionID,
                                    socket,
                                    this
                                );
                                return;
                            } else if (sessionID) {
                                socket.to(sessionID).emit("opponent_disconnected", {
                                    type: "opponent_disconnected",
                                    message: "Your opponent left before the match fully began."
                                });
                                return;
                            }
                            const roomId: string = this.getRoomForUser(opponents.playerId!)!;
                            if (roomId)
                                this.DeleteRoom(opponents.playerId!);
                        }
                        let roomID: string | undefined = room.getRoomID();
                        if (roomID) {
                            this.DeleteGame(roomID);
                        }
                        this.DeleteRoom(userId);
                    }
                }
                this.handleDisconnect(socket, userId)
            });
        });
    }

    private addSession(userId: string, socketId: string) {
        this.activeSessions.set(userId, socketId);
    }
    private GetSessionUserId(socketId: string): (string | undefined) {
        for (const [userId, sid] of this.activeSessions.entries()) {
            if (sid === socketId) {
                this.activeSessions.delete(userId);
                return userId;
            }
        }
        return undefined;
    }

    private removeSession(socketId: string): (string | undefined) {
        for (const [userId, sid] of this.activeSessions.entries()) {
            if (sid === socketId) {
                this.activeSessions.delete(userId);
                return userId;
            }
        }
        return undefined;
    }

    private handlePlayerJoin(socket: Socket, data: gamePros): void {

        data.Player = data.Player || {} as playerPros;
        data.Oponent = data.Oponent || {} as playerPros;

        const user = socket.data.user;
        if (data.Player) {
            data.Player.playerId = String(user.id);
            data.Player.playerName = user.username!;
            data.Player.imgUrl = user.avatar!;
        }

        const newPlayerSession: PlayerSession = {
            socketId: socket.id,
            socket: socket,
            name: data.Player.playerName!,
            id: data.Player.playerId!,
        };

        data.Player.playerId = data.Player.playerId!;

        if (this.activeSessions.get(data.Player.playerId)) {
            let Player: playerPros = this.getUsersProps(data.Player.playerId)!;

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
            this.addSession(data.Player.playerId!, socket.id);

        if (this.waitingPlayers.length === 0) {


            const roomId: (string) = `room${Date.now()}`;

            if (this.getRoomForUser(data.Player.playerId!) === undefined) {
                this.Add_Or_Edit_OpponentToThisUserInThisRoom(data.Player.playerId!, this.createRoomPops(roomId, undefined));
                data.roomId = roomId;
            }
            else {
                data.roomId = this.getRoomForUser(data.Player.playerId!);
                const itsOpponent: playerPros | undefined = this.getOpponentForUserFromAttachedRoom(data.Player.playerId!);
                if (itsOpponent) {
                    const opponentSession: string | undefined = this.activeSessions.get(itsOpponent.playerId!);
                    if (opponentSession) {
                        let skip: boolean = false;

                        let currentBoard: ((string | null)[] | undefined) = this.activeGames.get(data.roomId!);

                        if (this.waitingPlayers.findIndex(p => p.id === itsOpponent.playerId) !== -1)
                            skip = true;
                        if (!skip) {
                            data.type = 'game_start';
                            data.message = 'resume game';
                            data.Oponent = { ...itsOpponent };
                            data.gameState = true;
                            data.board = [...(currentBoard || Array(9).fill(null))];
                            data.Player.ItsMyturn = !(data.Oponent!.ItsMyturn);
                            data.Player.symbol = data.Oponent.symbol === 'X' ? 'O' : 'X';
                            data.Player.playerStatus = "AlreadyInGame";

                            let OpponentToSent: gamePros = {
                                ...data,
                                Oponent: { ...data.Player! },
                                Player: { ...data.Oponent! }
                            };

                            this.SetUsersProps(data.Player?.playerId!, data.Player!);
                            this.SetUsersProps(data.Oponent?.playerId!, data.Oponent!);

                            socket.to(opponentSession).emit("game_start", OpponentToSent);
                            socket.emit("game_start", data);
                            return;
                        }
                    }
                    this.rooms.delete(data.Player.playerId!);
                }
            }

            this.waitingPlayers.push(newPlayerSession);
            data.type = 'waiting';
            data.Player.playerStatus = "AlreadyInQueue";
            data.Player.ItsMyturn = true;
            data.Player.symbol = 'X';
            data.gameState = false;
            data.message = 'searching for opponent';

            this.SetUsersProps(data.Player?.playerId!, data.Player!);
            socket.emit("waiting", data);
        }
        else {

            let waitingOpponentPlayerObj: playerPros;
            let WaitingOpponentSession: PlayerSession;
            let OpponentToSent: gamePros;

            if (this.getRoomForUser(data.Player.playerId!)) {
                data.roomId = this.getRoomForUser(data.Player.playerId!);

                const itsOpponent: playerPros | undefined = this.getOpponentForUserFromAttachedRoom(data.Player.playerId!);
                if (itsOpponent) {
                    const opponentSession: string | undefined = this.activeSessions.get(itsOpponent.playerId!);
                    if (opponentSession) {
                        let skip = false;
                        if (this.waitingPlayers.findIndex(p => p.id === itsOpponent.playerId!) !== -1)
                            skip = true;
                        if (!skip) {
                            data.type = 'game_start';
                            data.message = 'resume game';
                            data.Oponent = { ...itsOpponent };
                            data.gameState = true;
                            data.board = [...this.activeGames.get(data.roomId!)!];
                            data.Player.ItsMyturn = !(data.Oponent!.ItsMyturn);
                            data.Player.symbol = data.Oponent.symbol === 'X' ? 'O' : 'X';
                            data.Player.playerStatus = "AlreadyInGame";
                            data.Oponent.playerStatus = "AlreadyInGame";

                            let OpponentToSent: gamePros = {
                                ...data,
                                Oponent: { ...data.Player! },
                                Player: { ...data.Oponent! }
                            };

                            this.SetUsersProps(data.Player.playerId!, data.Player);
                            this.SetUsersProps(data.Oponent.playerId!, data.Oponent);

                            socket.to(opponentSession).emit("game_start", OpponentToSent);
                            socket.emit("game_start", data);
                            return;
                        }
                    }
                    this.rooms.delete(data.Player.playerId!);
                }
            }
            else {

                WaitingOpponentSession = this.waitingPlayers.shift()!;

                this.usersPros.set(data.Player.playerId!, data.Player);

                const waitingroomID: string = this.getRoomForUser(WaitingOpponentSession.id)!;
                waitingOpponentPlayerObj = this.usersPros.get(WaitingOpponentSession.id)!;

                this.Add_Or_Edit_OpponentToThisUserInThisRoom(data.Player.playerId!, this.createRoomPops(waitingroomID, waitingOpponentPlayerObj));
                this.Add_Or_Edit_OpponentToThisUserInThisRoom(waitingOpponentPlayerObj.playerId!, this.createRoomPops(waitingroomID, data.Player));

                data.Oponent = waitingOpponentPlayerObj;
                data.type = 'game_start';
                data.message = "Game Started";
                data.roomId = waitingroomID;
                data.gameState = true;
                data.Player.ItsMyturn = !(data.Oponent.ItsMyturn!);
                data.Player.symbol = 'O';
                data.Player.playerStatus = "AlreadyInGame";
                data.Oponent.playerStatus = "AlreadyInGame";

                OpponentToSent = { ...data };

                OpponentToSent.Player = data.Oponent;
                OpponentToSent.Oponent = data.Player;

                OpponentToSent.Player.ItsMyturn = (data.Oponent.ItsMyturn);
                OpponentToSent.Oponent.ItsMyturn = (data.Player.ItsMyturn);

                this.SetUsersProps(data.Player.playerId!, data.Player);
                this.SetUsersProps(data.Oponent.playerId!, data.Oponent);

                socket.emit("game_start", data);
                WaitingOpponentSession.socket.emit("game_start", OpponentToSent);

                socket.join(data.roomId!);
                WaitingOpponentSession.socket.join(data.roomId!);
            }
        }
    }
    private handleDisconnect(socket: Socket, userId?: string): void {
        this.waitingPlayers = this.waitingPlayers.filter(p => p.socketId !== socket.id);
        if (userId) {
            this.usersPros.delete(userId);
        }
    }

    public checkWinner(board: (string | null)[]): 'X' | 'O' | 'Draw' | null {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];

        for (const [a, b, c] of lines) {
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                return board[a] as 'X' | 'O';
            }
        }
        if (!board.includes(null)) return 'Draw';
        return null;
    }
}

async function AsyncRabbitMQ() {
    await connectRabbitMQ();
}

const PORT = parseInt(process.env.PORT || '3003', 10);
const server = new GameServer(PORT);
