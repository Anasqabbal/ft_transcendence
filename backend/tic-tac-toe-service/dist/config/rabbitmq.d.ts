import type { Channel } from "amqplib";
export declare function connectRabbitMQ(retries?: number): Promise<Channel | null>;
export declare function getChannel(): Channel | null;
//# sourceMappingURL=rabbitmq.d.ts.map