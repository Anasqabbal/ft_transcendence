"use client";
import { Navbar } from "@/components/Navbar";
import Friends from "@/components/chat/Friends"
import Search from "@/components/chat/Search"
import Conversation from "@/components/chat/Conversation";
import Chat from "@/components/chat/Chat";
import { useEffect, useRef, useState } from "react";
import { chat_api } from "@/lib/chat_api";
import { MsgData } from "@/components/chat/Conversation";
import { useSocket } from "@/context/SocketContext";
import { UserDataSchema, MsgDataSchema, UnreadCountsSchema, ConversationSchema } from "./chat-schemas";
import { z } from "zod";

interface Conversation {
  id: number;
  user1_id: number;
  user2_id: number;
}

interface userData {
  user_id: number;
  username: string;
  avatar?: string | null;
}

export default function Chatpage() {
  const socket = useSocket();
  const [switchToConversation, setSwitchToConversation] = useState(false);
  const [room, setRoom] = useState<string | null>(null);
  const [otherUser, setOtherUser] = useState<any>(null);
  const [conversationData, setConversationData] = useState<Conversation | null>(null);
  const [oldMessages, setOldMessages] = useState<MsgData[]>([]);
  const [currentUser, setCurrentUser] = useState<userData | null>(null);
  const [listUsersSearched, setListUsersSearched] = useState<any[] | null>([]);
  const [unreadCounts, setUnreadCounts] = useState<Record<number, number>>({});
  const [showConvMobile, setShowConvMobile] = useState(false);
  const currentOtherUserRef = useRef<number | null>(null);

  useEffect(() => {
    if (!socket) return;

    socket.emit("get_user");

    socket.on("current_user", (raw: unknown) => {
      const result = UserDataSchema.safeParse(raw);
      if (!result.success) {
        console.error("[current_user] invalid payload", result.error.flatten());
        return;
      }
      setCurrentUser(result.data);
    });
    return () => {
      socket.off("current_user");
    };
  }, [socket]);

  useEffect(() => {
    if (!currentUser) return;
    const fetchUnread = async () => {
      try {
        const res = await chat_api.get(`/message/unread-counts?userId=${currentUser.user_id}`);
        const parsed = UnreadCountsSchema.safeParse(res.data);
        if (parsed.success) {
          setUnreadCounts(parsed.data);
        } else {
          console.error("[UnreadCounts] invalid payload", parsed.error.flatten());
        }
      } catch (err) {
        console.error("Failed to fetch unread counts:", err);
      }
    };
    fetchUnread();
  }, [currentUser]);

  useEffect(() => {
    if (!socket || !currentUser) return;

    const handleNewMessage = (raw: unknown) => {
      const result = MsgDataSchema.safeParse(raw);
      if (!result.success) {
        console.error("[receive_message] invalid payload", result.error.flatten());
        return;
      }
      const data = result.data;
      if (data.sender_id !== currentUser.user_id && data.sender_id !== currentOtherUserRef.current) {
        setUnreadCounts(prev => ({
          ...prev,
          [data.sender_id]: (prev[data.sender_id] || 0) + 1,
        }));
      }
    };

    socket.on("receive_message", handleNewMessage);
    return () => {
      socket.off("receive_message", handleNewMessage);
    };
  }, [socket, currentUser]);

  const SelectFriend = async (friendId: number, otherUser: any) => {
    if (!socket || !currentUser) return;

    try {
      const res = await chat_api.post("/conversation", {
        user1_id: currentUser.user_id,
        user2_id: friendId,
      });

      const parsedConv = ConversationSchema.safeParse(res.data);
      if (!parsedConv.success) return console.error("[SelectFriend] invalid conversation payload", parsedConv.error.flatten());

      const conversation = parsedConv.data;
      setConversationData(conversation);

      const messagesRes = await chat_api.get(`/message/${conversation.id}`);
      const parsedMsg = z.array(MsgDataSchema).safeParse(messagesRes.data);
      if (!parsedMsg.success) return console.error("[SelectFriend] invalid messages payload", parsedMsg.error.flatten());

      setOldMessages(parsedMsg.data);

      const roomName = `conversation_${conversation.id}`;
      socket.emit("join_room", roomName);
      setSwitchToConversation(true);
      setRoom(roomName);
      setOtherUser(otherUser);
      currentOtherUserRef.current = friendId;
      setUnreadCounts(prev => ({ ...prev, [friendId]: 0 }));
      setShowConvMobile(true);

    } catch (error) {
      console.error("Error creating conversation:", error);
    }
  };

  return (
    <>
      <Navbar activePage="chat" />
      <div
        className="h-[calc(100vh-56px)] sm:h-[calc(100vh-60px)] bg-cover bg-center flex justify-center relative"
        style={{ backgroundImage: "url('./assets/bg.jpg')" }}
      >
        <div
          className="border border-purple-800/60 rounded-xl shadow-lg shadow-purple-500/30
                                w-full sm:w-[95%] md:w-[92%]
                                h-[calc(100%-12px)] sm:h-[85%]
                                absolute top-[6px] sm:top-[8%]
                                bg-black/95 backdrop-blur-sm flex overflow-hidden"
        >
          <div
            className={`
                            flex-shrink-0 bg-[#070010] text-white flex flex-col border-r border-purple-900/40
                            ${showConvMobile ? "hidden" : "flex"} md:flex
                            w-full md:w-[30%] md:min-w-[200px] rounded-l-lg
                        `}
          >
            <Search setListUsersSearched={setListUsersSearched} currentUser={currentUser} />
            <div className="flex-1 overflow-y-auto">
              <Friends onSelectFriend={SelectFriend} listUsersSearched={listUsersSearched} unreadCounts={unreadCounts} selectedFriendId={otherUser?.user_id ?? null} />
            </div>
          </div>

          <div
            className={`
                            flex-1 bg-[#050010] text-white flex flex-col rounded-r-lg min-w-0
                            ${showConvMobile ? "flex" : "hidden"} md:flex
                        `}
          >
            {showConvMobile && (
              <button
                className="md:hidden flex items-center gap-2 px-3 py-2 text-[#a7f641] text-sm font-bebas tracking-widest border-b border-purple-900/40"
                onClick={() => setShowConvMobile(false)}
              >
                ← Back
              </button>
            )}

            {switchToConversation && currentUser && otherUser && room && socket && conversationData && conversationData.id ? (
              <Conversation
                socket={socket}
                room={room}
                currentUser={currentUser}
                otherUser={otherUser}
                conversation_id={conversationData.id}
                oldMessages={oldMessages}
              />
            ) : (
              <Chat />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
