"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { chat_api } from "@/lib/chat_api";
import { useUserStore } from "@/store/useUserStore";
import { FriendsListSchema } from "@/app/chat/chat-schemas";


interface Friend {
  user_id: number;
  username: string;
  avatar: string | null;
}

export function FriendsSidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(false);
  const { user } = useUserStore();

  useEffect(() => {
    if (!isOpen || !user) return;

    const fetchFriends = async () => {
      setLoading(true);
      try {
        const res = await chat_api.get(`/friendship/friends?userId=${user.user_id}`);
        const parsed = FriendsListSchema.safeParse(res.data);
        if (parsed.success) {
          setFriends(parsed.data.data as Friend[]);
        } else {
          console.error("[FriendsSidebar] Invalid friends list payload", parsed.error.flatten());
        }
      } catch (err) {
        console.error("Failed to fetch friends:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFriends();
  }, [isOpen, user]);

  return (
    <>

      <button
        onClick={() => setIsOpen(true)}
        className={`fixed right-0 top-1/2 -translate-y-1/2 z-40 transition-all duration-300 
        hover:scale-110 hover:drop-shadow-[0_0_15px_rgba(167,246,65,0.8)] 
        ${isOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      >
        <img
          src="/assets/cub.png"
          alt="Friends Menu"
          className="w-12 h-12 object-contain"
        />
      </button>


      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}


      <div
        className={`fixed top-1/2 -translate-y-1/2 right-0 z-50 transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <div className="relative">
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-1 right-6 z-10 p-1.5 rounded-lg transition-colors duration-200"
          >
            <img src="assets/X.png" alt="Close" className="w-10 h-10 object-contain" />
          </button>

          <Image
            src="/assets/side.png"
            alt="Sidebar Frame"
            width={300}
            height={500}
            className="object-contain"
            priority
          />


          <div className="absolute left-[55px] top-[50px] flex flex-col p-5 pt-6 w-[230px] h-[530px]">
            <h2 className="font-bebas text-[#a7f641] text-[24px] leading-none mb-4">
              FRIENDS
            </h2>


            <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar" style={{ maxHeight: "450px" }}>
              <div className="space-y-2">
                {loading ? (
                  <p className="text-white/40 text-sm text-center py-4 font-bebas tracking-widest">Loading...</p>
                ) : friends.length === 0 ? (
                  <p className="text-white/30 text-sm text-center py-4 font-bebas tracking-widest">No friends yet</p>
                ) : (
                  friends.map((friend) => (
                    <FriendCard key={friend.user_id} friend={friend} />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          border-radius: 3px;
        }
      `}</style>
    </>
  );
}

function FriendCard({ friend }: { friend: Friend }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-lg bg-[url('/assets/bguser.png')] transition-opacity duration-200 cursor-pointer hover:opacity-80">
      <div className="relative">
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#8208da]">
          <Image
            src={friend.avatar || "/assets/logo.png"}
            alt={friend.username}
            width={40}
            height={40}
            className="object-cover"
          />
        </div>

        <div
          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-black"
          style={{ backgroundColor: "#a7f641" }}
        />
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-bebas text-white text-[20px] leading-none truncate">
          {friend.username}
        </p>
      </div>
    </div>
  );
}
