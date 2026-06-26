"use client";
import { TbSend } from "react-icons/tb";
import { useEffect, useRef, useState } from "react";
import { Socket } from "socket.io-client";
import { MdOutlineMoreVert } from "react-icons/md";
import Link from "next/link";
import { User, UserPlus } from "lucide-react";
import Typing3dots from "./Typing3dots";
import { MdBlock } from "react-icons/md";
import { chat_api } from "@/lib/chat_api";
import { IoGameController } from "react-icons/io5";
import { useRouter } from "next/navigation";
import {
    MsgDataSchema,
    TypeDataSchema,
    TypeDataSeenSchema,
    BlockEventSchema,
    BlockCheckSchema,
} from "@/app/chat/chat-schemas";


// Types derived from Zod schemas — validated at the socket boundary
export interface MsgData {
    content: string;
    room?: string;
    conversation_id: number,
    sender_id: number,
    created_at: string,
    isSeen?: boolean,
}

interface ConversationProps {
    socket: Socket;
    room: string;
    currentUser: any;
    otherUser: any;
    conversation_id: number;
    oldMessages: MsgData[];
}

interface TypeData {
    room: string;
    conversation_id: number;
    sender_id: number;
    other_user_id: number;
    checker: boolean;
}

interface TypeDataSeen {
    conversation_id: number;
    other_user_id: number;
}

export default function Conversation({ socket, room, currentUser, otherUser, conversation_id, oldMessages }: ConversationProps) {
    const [currentMsg, setCurrentMsg] = useState("");
    const [listMsgData, setlistMsgData] = useState<MsgData[]>([]);
    const [isTyping, setisTyping] = useState<boolean>(false);
    const [menuStatus, setMenuStatus] = useState<boolean>(false);
    const [blockStatus, setBlockStatus] = useState<number>(0);
    const [actionLoading, setActionLoading] = useState<boolean>(false);

    const router = useRouter();
    useEffect(() => {
        setlistMsgData(oldMessages);
    }, [oldMessages]);

    const sendMsg = () => {
        if (!currentMsg.trim() || blockStatus !== 0 || currentMsg.length > 500)
            return;
        const msgData: MsgData = {
            content: currentMsg,
            room: room,
            conversation_id: conversation_id,
            sender_id: currentUser.user_id,
            created_at: "",
        }
        socket.emit("send_message", msgData);
        setCurrentMsg("");
    }

    const typing = (value: string) => {
        setCurrentMsg(value);
        const msgData: TypeData = {
            room: room,
            conversation_id: conversation_id,
            sender_id: currentUser.user_id,
            other_user_id: otherUser.user_id,
            checker: value === "" ? false : true,
        }
        socket.emit("typing", msgData);
    }

    useEffect(() => {
        const handleReceiveMessage = (raw: unknown) => {
            const result = MsgDataSchema.safeParse(raw);
            if (!result.success) {
                console.error("[receive_message] invalid payload", result.error.flatten());
                return;
            }
            const data = result.data;
            if (data.conversation_id === conversation_id) {
                setlistMsgData((list) => [...list, data])
                setisTyping(false);

                if (data.sender_id !== currentUser.user_id) {
                    socket.emit("message_seen", {
                        conversation_id: conversation_id,
                        other_user_id: data.sender_id
                    });
                }
            }
        };

        const handleTyping = (raw: unknown) => {
            const result = TypeDataSchema.safeParse(raw);
            if (!result.success) {
                console.error("[typing] invalid payload", result.error.flatten());
                return;
            }
            const data = result.data;
            if (data.conversation_id === conversation_id)
                setisTyping(data.checker);
        };

        const handleMessagesSeen = (raw: unknown) => {
            const result = TypeDataSeenSchema.safeParse(raw);
            if (!result.success) {
                console.error("[messages_seen] invalid payload", result.error.flatten());
                return;
            }
            const data = result.data;
            if (data.conversation_id === conversation_id) {
                setlistMsgData((prev) =>
                    prev.map((msg) =>
                        msg.sender_id === data.other_user_id
                            ? { ...msg, isSeen: true }
                            : msg
                    )
                );
            }
        };

        const handleUserBlocked = (raw: unknown) => {
            const result = BlockEventSchema.safeParse(raw);
            if (!result.success) {
                console.error("[user_blocked] invalid payload", result.error.flatten());
                return;
            }
            const data = result.data;
            if (
                (data.blocker_id === currentUser.user_id && data.blocked_id === otherUser.user_id) ||
                (data.blocker_id === otherUser.user_id && data.blocked_id === currentUser.user_id)
            ) {
                checkBlock();
            }
        };

        const handleUserUnblocked = (raw: unknown) => {
            const result = BlockEventSchema.safeParse(raw);
            if (!result.success) {
                console.error("[user_unblocked] invalid payload", result.error.flatten());
                return;
            }
            const data = result.data;
            if (
                (data.blocker_id === currentUser.user_id && data.blocked_id === otherUser.user_id) ||
                (data.blocker_id === otherUser.user_id && data.blocked_id === currentUser.user_id)
            ) {
                checkBlock();
            }
        };

        socket.on("receive_message", handleReceiveMessage);
        socket.on("typing", handleTyping);
        socket.on("messages_seen", handleMessagesSeen);
        socket.on("user_blocked", handleUserBlocked);
        socket.on("user_unblocked", handleUserUnblocked);

        return () => {
            socket.off("receive_message", handleReceiveMessage);
            socket.off("typing", handleTyping);
            socket.off("messages_seen", handleMessagesSeen);
            socket.off("user_blocked", handleUserBlocked);
            socket.off("user_unblocked", handleUserUnblocked);
        };
    }, [socket, conversation_id, currentUser?.user_id, otherUser?.user_id]);

    const BlockUser = async () => {
        if (actionLoading) return;
        setActionLoading(true);
        try {
            await chat_api.post("/block", {
                blocker_id: currentUser.user_id,
                blocked_id: otherUser.user_id,
            });
            setMenuStatus(false);
            socket.emit("block_user", {
                blocker_id: currentUser.user_id,
                blocked_id: otherUser.user_id,
            });
            await checkBlock();
        } catch (error) {
            console.log("Error Failed Blocked User", error);
        }
        setActionLoading(false);
    };

    const UnBlockUser = async () => {
        if (actionLoading) return;
        setActionLoading(true);
        try {
            await chat_api.delete("/deleteBlock", {
                data: {
                    blocker_id: currentUser.user_id,
                    blocked_id: otherUser.user_id,
                },
            });
            socket.emit("unblock_user", {
                blocker_id: currentUser.user_id,
                blocked_id: otherUser.user_id,
            });
            await checkBlock();
        } catch (error) {
            console.error("Failed to unblock user:", error);
        }
        setActionLoading(false);
    };

    const checkBlock = async () => {
        try {
            const resultat = await chat_api.get("/blockCheck", {
                params: {
                    blocker_id: currentUser.user_id,
                    blocked_id: otherUser.user_id,
                },
            });
            const parsed = BlockCheckSchema.safeParse(resultat.data);
            if (parsed.success) {
                setBlockStatus(parsed.data.blocked);
            } else {
                console.error("[Conversation] invalid block check payload", parsed.error.flatten());
            }
        }
        catch (error) {
            console.log("Error checking block status", error);
        }
    };

    useEffect(() => {
        if (!currentUser || !otherUser) return;
        checkBlock();
    }, [conversation_id, currentUser?.user_id, otherUser?.user_id]);

    useEffect(() => {
        if (!otherUser) return;
        const data: TypeDataSeen = {
            conversation_id: conversation_id,
            other_user_id: otherUser.user_id,
        }
        socket.emit("message_seen", data);
    }, [conversation_id, otherUser?.user_id]);

    const sendGameInvite = () => {
        if (actionLoading) return;
        socket.emit("game_invite", {
            from: currentUser.user_id,
            to: otherUser.user_id
        });
        setMenuStatus(false);
    };

    const chatRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    }, [listMsgData, isTyping]);

    return (
        <div className="flex flex-col h-full min-h-0">

            <div className="flex-shrink-0 border-b border-purple-800/60 flex items-center px-3 py-2 sm:px-4 sm:py-3 gap-3 bg-[#050010]">
                <div className="border-2 w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 border-purple-800 rounded-full overflow-hidden">
                    <img src={otherUser.avatar || "/assets/logo.png"} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                    <h1 className="font-bebas text-[16px] sm:text-[18px] text-white tracking-widest truncate leading-none">
                        {otherUser.username}
                    </h1>
                    {isTyping && (
                        <p className="text-[10px] sm:text-[11px] text-[#a7f641] animate-pulse">Typing....</p>
                    )}
                </div>
                <div className="relative">
                    <MdOutlineMoreVert className="text-white/60 text-xl flex-shrink-0 cursor-pointer"
                        onClick={() => setMenuStatus(!menuStatus)} />
                    {menuStatus && (
                        <div className="absolute right-0 mt-3 w-44 sm:w-48 origin-top-right overflow-hidden rounded-xl border-2 border-purple-800 bg-[#120520] p-1 shadow-[0_0_30px_rgba(130,8,218,0.5)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">

                            <nav className="flex flex-col gap-1">
                                <Link href={`/profile?userId=${otherUser.user_id}`} className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[url('/chat/purpleBg.jpeg')] hover:text-black">
                                    <User size={16} /> Profile
                                </Link>
                                {blockStatus === 0 ? (
                                    <button
                                        className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm font-medium text-red-400 transition-colors hover:bg-[url('/chat/redBg.png')] hover:text-black disabled:opacity-50"
                                        disabled={actionLoading}
                                        onClick={() => { BlockUser() }}
                                    >
                                        <MdBlock size={16} /> {actionLoading ? 'Blocking...' : 'Block user'}
                                    </button>
                                ) : blockStatus === 1 ? (
                                    <button
                                        className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm font-medium text-green-500 transition-colors hover:bg-[url('/chat/unblock.png')] hover:text-black disabled:opacity-50"
                                        disabled={actionLoading}
                                        onClick={() => { UnBlockUser() }}
                                    >
                                        <MdBlock size={16} /> {actionLoading ? 'Unblocking...' : 'Unblock user'}
                                    </button>
                                ) : null}
                                {blockStatus === 0 && (
                                    <button
                                        className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm font-medium text-green-500 transition-colors hover:bg-[url('/chat/unblock.png')] hover:text-black disabled:opacity-50"
                                        disabled={actionLoading}
                                        onClick={() => { sendGameInvite() }}
                                    >
                                        <IoGameController size={16} /> Game Invite
                                    </button>
                                )}
                            </nav>
                        </div>
                    )}
                </div>
            </div>


            <div ref={chatRef}
                className="flex-1 overflow-y-auto scrollbar scrollbar-thumb-purple-800 scrollbar-track-transparent px-2 sm:px-3 py-2 space-y-1.5"
            >
                {listMsgData.map((e, index) =>
                (
                    <div
                        key={index}
                        className={`flex ${e.sender_id !== currentUser.user_id ? "justify-start" : "justify-end"}`}
                    >
                        <div
                            className={`w-fit break-words max-w-[75%] sm:max-w-[70%] px-3 py-1.5 text-sm leading-relaxed tracking-wide
                                    ${e.sender_id !== currentUser.user_id
                                    ? "rounded-t-lg rounded-e-lg bg-gray-900"
                                    : "rounded-t-lg rounded-s-lg bg-purple-800"
                                }`}
                        >
                            <p className="text-white">{e.content}</p>
                            <p className={`text-[10px] mt-0.5 ${e.sender_id !== currentUser.user_id ? "text-gray-600" : "text-purple-400"}`}>
                                {new Date(e.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", })}
                                {e.sender_id === currentUser.user_id && (e.isSeen ? " seen" : " not seen ")}
                            </p>
                        </div>
                    </div>
                )
                )}
                {
                    isTyping ?
                        <Typing3dots />
                        : null
                }
            </div>


            <form
                onSubmit={(e) => { e.preventDefault(); sendMsg(); }}
                className="flex-shrink-0 flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-3 bg-[#050010]"
            >
                {blockStatus === 0 ? (
                    <>
                        <input
                            className="flex-1 border border-purple-800 rounded-lg bg-gray-800 px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#8208da] transition-colors"
                            type="text"
                            value={currentMsg}
                            placeholder="Type a message"
                            onChange={(event) => { typing(event.target.value) }}
                        />
                        <button
                            type="submit"
                            className="flex-shrink-0 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-[#8208da] transition-colors"
                        >
                            <TbSend className="text-white text-base sm:text-lg" />
                        </button>
                    </>
                ) : blockStatus === 1 ? (
                    <>
                        <div className="w-full text-center text-gray-500 text-sm tracking-widest">
                            You have blocked this user. Unblock to send messages.
                        </div>
                        <button
                            type="submit"
                            disabled
                            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg bg-gray-800 cursor-not-allowed opacity-50"
                        >
                            <TbSend className="text-gray-500" />
                        </button>
                    </>
                ) : (
                    <>
                        <div className="w-full text-center text-gray-500 text-sm tracking-widest">
                            You cannot send messages to this user.
                        </div>
                        <button
                            type="submit"
                            disabled
                            className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg bg-gray-800 cursor-not-allowed opacity-50"
                        >
                            <TbSend className="text-gray-500" />
                        </button>
                    </>
                )}
            </form>
        </div>
    );
}
