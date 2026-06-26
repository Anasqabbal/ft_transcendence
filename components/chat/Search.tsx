"use client";
import { chat_api } from "@/lib/chat_api";
import { useEffect, useState } from "react";
import { FriendsListSchema } from "@/app/chat/chat-schemas";

interface userData {
    user_id: number;
    username: string;
    avatar?: string | null;
}
type SetListProps = {
    setListUsersSearched: (ListUsersSearched: any[] | null) => void;
    currentUser: userData | null;
};

export default function Search({ setListUsersSearched, currentUser }: SetListProps) {
    const [users, setUsers] = useState<userData[] | null>([]);
    const onSearch = (value: string) => {
        console.log("search:", value);
        const filteredUsers = users?.filter(user =>
            user.username.toLowerCase().includes(value.toLowerCase())
        );
        console.log("filterUsers:", filteredUsers);
        if (filteredUsers)
            setListUsersSearched(filteredUsers);
    };
    const getUsers = async () => {
        try {
            console.log("fetching friends list");
            const res = await chat_api.get(`/friendship/friends?userId=${currentUser?.user_id}`);
            const parsed = FriendsListSchema.safeParse(res.data);
            if (parsed.success) {
                setUsers(parsed.data.data);
                setListUsersSearched(parsed.data.data);
                console.log("friends:", parsed.data.data);
            } else {
                console.error("[Search] invalid friendship list payload", parsed.error.flatten());
            }
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        console.log("before");
        console.log("currentUser", currentUser);

        if (currentUser) {
            getUsers();
        }
    }, [currentUser]);
    return (
        <div className="border-b border-purple-900/40 px-3 py-3 sm:px-4 sm:py-4 bg-[#070010]">
            <h1 className="font-bebas text-[22px] sm:text-[26px] text-[#a7f641] tracking-[0.2em] mb-2 sm:mb-3">Messages</h1>
            <input
                className="w-full px-3 py-2 text-sm bg-[#0a0018] border border-purple-800/60 rounded-lg text-white placeholder-white/25
                           focus:outline-none focus:border-[#a7f641] focus:shadow-[0_0_10px_rgba(167,246,65,0.15)] transition-all duration-300"
                type="search"
                placeholder="Search friends..."
                onChange={(e) => onSearch(e.target.value)}
            />
        </div>
    );
}