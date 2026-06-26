export interface UserUpdateMessage {
    type: "User_register";
    user_id: number;
    username: string;
    avatar: string;
    o_type: string;
  }

  export type RabbitMQMessage = UserUpdateMessage ;
