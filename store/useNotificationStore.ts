import { create } from 'zustand';
import { chat_api } from '@/lib/chat_api';
import { PendingNotificationsSchema } from '@/app/chat/chat-schemas';

export type NotificationType = 'game_invite' | 'friend_request';

export interface Notification {
    id: string;
    dbId?: number;
    type: NotificationType;
    from: number;
    fromUsername?: string;
    timestamp: number;
}

interface NotificationState {
    notifications: Notification[];
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
    removeNotification: (id: string) => void;
    clearAll: () => void;
    loadFromServer: (userId: number) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
    notifications: [],

    addNotification: (notification) =>
        set((state) => {
            if (notification.dbId && state.notifications.some((n) => n.dbId === notification.dbId)) {
                return state;
            }
            return {
                notifications: [
                    {
                        ...notification,
                        id: `${notification.type}_${notification.from}_${Date.now()}`,
                        timestamp: Date.now(),
                    },
                    ...state.notifications,
                ],
            };
        }),

    removeNotification: (id) =>
        set((state) => ({
            notifications: state.notifications.filter((n) => n.id !== id),
        })),

    clearAll: () => set({ notifications: [] }),

    loadFromServer: async (userId: number) => {
        try {
            const res = await chat_api.get(`/notifications/pending?userId=${userId}`);
            const parsed = PendingNotificationsSchema.safeParse(res.data);
            if (parsed.success && parsed.data.success && parsed.data.data) {
                const serverNotifs: Notification[] = parsed.data.data.map((n: any) => ({
                    id: `${n.type}_${n.from}_${new Date(n.createdAt).getTime()}`,
                    dbId: n.id,
                    type: n.type as NotificationType,
                    from: n.from,
                    fromUsername: n.fromUsername,
                    timestamp: new Date(n.createdAt).getTime(),
                }));
                set({ notifications: serverNotifs });
            } else if (!parsed.success) {
                console.error('[NotificationStore] Invalid pending notifications payload', parsed.error.flatten());
            }
        } catch (err) {
            console.error('Failed to load notifications from server:', err);
        }
    },
}));
