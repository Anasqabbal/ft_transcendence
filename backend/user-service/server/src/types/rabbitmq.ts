export interface GameUpdateMessage {
    type: "game_finished";
    game_id: string;
    winner_id: number;
    player_ids: number[];
    game_type: string;
    date: Date;
  }

  export type RabbitMQMessage = GameUpdateMessage ;
