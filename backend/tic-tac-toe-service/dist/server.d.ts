import { playerPros } from './types';
declare class roomsProps {
    private roomID;
    private opponent;
    constructor(roomID: string, opponent: playerPros | undefined);
    getRoomID(): string | undefined;
    getOpponent(userid: string): playerPros | undefined;
    setRoomID(id: string): void;
    setOpponent(opponent: playerPros | undefined): void;
}
export declare class GameServer {
    private io;
    private waitingPlayers;
    private activeSessions;
    private usersPros;
    private rooms;
    private activeGames;
    createRoomPops(roomID: string, opponent: (playerPros | undefined)): roomsProps;
    getRoomProps(userID: string): roomsProps | undefined;
    DeleteRoom(userId: string): void;
    Add_Or_Edit_OpponentToThisUserInThisRoom(userId: string, room: roomsProps): void;
    getRoomForUser(userId: string): (string | undefined);
    getOpponentForUserFromAttachedRoom(userId: string): (playerPros | undefined);
    getUsersProps(playerID: string): (playerPros | undefined);
    SetUsersProps(playerID: string, playerProps: playerPros): (void);
    SetActiveGames(roomID: string, board: (string | null)[]): void;
    GetActiveGames(roomID: string): (((string | null)[]) | undefined);
    DeleteGame(roomID: string): void;
    constructor(port: number);
    private setupSocketEvents;
    private addSession;
    private GetSessionUserId;
    private removeSession;
    private handlePlayerJoin;
    private handleDisconnect;
    checkWinner(board: (string | null)[]): 'X' | 'O' | 'Draw' | null;
}
export {};
//# sourceMappingURL=server.d.ts.map