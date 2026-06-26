'use client';

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { User, Settings, LogOut, Menu, X, Search, Bell, Gamepad2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/useUserStore";
import { useNotificationStore, Notification } from "@/store/useNotificationStore";
import { useSocket } from "@/context/SocketContext";
import { chat_api } from "@/lib/chat_api";
import { OtherUserSchema } from "@/app/chat/chat-schemas";
interface NavbarProps {
  activePage?: "home" | "leaderboard" | "dashboard" | "play" | "chat" | "null";
}

export function Navbar({ activePage = "home" }: NavbarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const { notifications, addNotification, removeNotification, clearAll, loadFromServer } = useNotificationStore();
  const socket = useSocket();
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [Loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/me');
        if (res.data.success) {
          setUser(res.data.user);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
      finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleGameInvite = (data: { from: number; fromUsername?: string; notifId?: number }) => {
      addNotification({
        type: 'game_invite',
        from: data.from,
        fromUsername: data.fromUsername,
        dbId: data.notifId,
      });
    };

    const handleFriendRequest = (data: { from: number; fromUsername?: string; notifId?: number }) => {
      addNotification({
        type: 'friend_request',
        from: data.from,
        fromUsername: data.fromUsername,
        dbId: data.notifId,
      });
    };

    socket.on("game_invite_accepted", (data) => {
      router.push("/uno");
    });

    socket.on("game_starting", (data) => {
      router.push("/uno");
    });

    socket.on("receive_game_invite", handleGameInvite);
    socket.on("receive_friend_request", handleFriendRequest);

    return () => {
      socket.off("receive_game_invite", handleGameInvite);
      socket.off("receive_friend_request", handleFriendRequest);
      socket.off("game_invite_accepted");
      socket.off("game_starting");
    };
  }, [socket, addNotification]);

  useEffect(() => {
    if (user?.user_id) {
      loadFromServer(user.user_id);
    }
  }, [user?.user_id, loadFromServer]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
        setSearchQuery("");
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await chat_api.get("/otherUser", { params: { me: user.user_id } });
        const parsed = OtherUserSchema.safeParse(res.data);
        if (parsed.success && parsed.data.success) {
          setAllUsers(parsed.data.data);
        } else if (!parsed.success) {
          console.error("[Navbar] Invalid otherUser payload", parsed.error.flatten());
        }
      } catch (err) {
        console.error("Failed to fetch users for search:", err);
      }
    };
    if (user) fetchUsers();
  }, [user]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (!value.trim()) {
      setSearchResults([]);
      return;
    }
    const query = value.toLowerCase();
    const filtered = allUsers
      .filter((u) =>
        u.username.toLowerCase().includes(query) && u.user_id !== user?.user_id
      )
      .sort((a, b) => {
        const aName = a.username.toLowerCase();
        const bName = b.username.toLowerCase();
        const aStarts = aName.startsWith(query);
        const bStarts = bName.startsWith(query);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        const aIndex = aName.indexOf(query);
        const bIndex = bName.indexOf(query);
        return aIndex - bIndex;
      });
    setSearchResults(filtered);
  };

  const handleLogout = async () => {
    try {
      const res = await api.post("/logout");
      if (res.data.validation) {
        router.push('/user-m');
      }
    } catch (error) {
      console.error("Error logging out:", error);
    }
    useUserStore.getState().logout();
    router.push('/user-m');
  };

  const handleAcceptGameInvite = async (notif: Notification) => {
    removeNotification(notif.id);
    if (notif.dbId) {
      try {
        await chat_api.put(`/notifications/${notif.dbId}/accept`);
      } catch (err) {
        console.error('Failed to accept game invite in DB:', err);
      }
    }
    socket?.emit("accept_game_invite", {
      from: notif.from,
      to: user?.user_id,
      notifId: notif.dbId
    });
  };

  const handleAcceptFriendRequest = async (notif: Notification) => {
    let success = false;
    if (notif.dbId) {
      try {
        await chat_api.put(`/notifications/${notif.dbId}/accept`);
        success = true;
      } catch (err) {
        console.error('Failed to accept friend request in DB:', err);
        if (socket) {
          socket.emit("accept_friend_request", { from: notif.from, notifId: notif.dbId });
          success = true;
        }
      }
    } else if (socket) {
      socket.emit("accept_friend_request", { from: notif.from, notifId: notif.dbId });
      success = true;
    }
    if (success) {
      removeNotification(notif.id);
    }
  };

  const handleDecline = async (notif: Notification) => {
    let success = false;
    if (notif.dbId) {
      try {
        await chat_api.put(`/notifications/${notif.dbId}/decline`);
        success = true;
      } catch (err) {
        console.error('Failed to decline notification in DB:', err);
        if (notif.type === 'friend_request' && socket) {
          socket.emit("decline_friend_request", { from: notif.from, notifId: notif.dbId });
          success = true;
        }
      }
    } else if (notif.type === 'friend_request' && socket) {
      socket.emit("decline_friend_request", { from: notif.from, notifId: notif.dbId });
      success = true;
    }
    if (success) {
      removeNotification(notif.id);
    }
  };

  if (Loading) return null;
  if (!user) return null;

  const navLinks = [
    { href: "/home", label: "Home", page: "home" },
    { href: "/play", label: "GAME", page: "play" },
    { href: "/leaderboard", label: "Leaderboard", page: "leaderboard" },
    { href: "/dashboard", label: "DASHBOARD", page: "dashboard" },
    { href: "/chat", label: "CHAT", page: "chat" },
  ];

  const unreadCount = notifications.length;

  return (
    <nav className="relative z-50 border-b-2 border-[#8208da]/30 bg-[url('/assets/navbar.jpg')]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 py-3 sm:py-4">


        <div className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2">
          <Link href="/home">
            <Image
              src="/assets/cardcrase.png"
              alt="CARDCRASE"
              width={180}
              height={38}
              priority
              className="w-[100px] sm:w-[130px] md:w-[160px] lg:w-[180px] cursor-pointer"
            />
          </Link>
        </div>


        <div className="hidden md:flex items-center justify-center gap-4 md:gap-6 lg:gap-8 py-2">
          {navLinks.map(({ href, label, page }) => (
            <Link
              key={page}
              href={href}
              className={`font-bebas text-[16px] md:text-[20px] lg:text-[24px] transition-colors hover:text-[#a7f641] ${activePage === page ? "text-[#a7f641]" : "text-[#d5cccc]"
                }`}
            >
              {label}
            </Link>
          ))}
        </div>


        <div className="absolute top-1/2 -translate-y-1/2 right-2 sm:right-4 md:right-6 lg:right-10 flex items-center gap-2 sm:gap-4">


          <button
            className="md:hidden p-2 text-[#d5cccc] hover:text-[#a7f641] transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>


          <div className="hidden sm:flex items-center relative" ref={searchRef}>
            <div className={`flex items-center rounded-full border-2 transition-all duration-300 overflow-hidden ${isSearchOpen
              ? "border-[#a7f641] bg-[rgba(0,0,0,0.6)] w-[160px] sm:w-[180px] md:w-[220px] shadow-[0_0_12px_rgba(167,246,65,0.3)]"
              : "border-transparent w-10"
              }`}>
              <button
                onClick={() => { setIsSearchOpen(!isSearchOpen); if (isSearchOpen) { setSearchQuery(""); setSearchResults([]); } }}
                className="flex-shrink-0 p-2 text-[#d5cccc] hover:text-[#a7f641] transition-colors"
                aria-label="Search"
              >
                <Search size={30} />
              </button>
              {isSearchOpen && (
                <input
                  type="text"
                  placeholder="Search users..."
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full bg-transparent text-white text-sm font-bebas placeholder-white/40 outline-none pr-3"
                />
              )}
            </div>

            {isSearchOpen && searchResults.length > 0 && (
              <div className="absolute top-full mt-2 right-0 w-64 max-h-72 overflow-y-auto rounded-xl border-2 border-[#a7f641] bg-[#120520] shadow-[0_0_30px_rgba(130,8,218,0.5)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200 z-50">
                {searchResults.map((u) => (
                  <Link
                    key={u.user_id}
                    href={`/profile?userId=${u.user_id}`}
                    onClick={() => { setIsSearchOpen(false); setSearchQuery(""); setSearchResults([]); }}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors border-b border-white/5"
                  >
                    <div className="w-8 h-8 rounded-full border-2 border-purple-700 overflow-hidden bg-black flex-shrink-0">
                      <img src={u.avatar || "/assets/logo.png"} alt={u.username} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-bebas text-[16px] text-white tracking-widest truncate">{u.username}</span>
                  </Link>
                ))}
              </div>
            )}
            {isSearchOpen && searchQuery.trim() && searchResults.length === 0 && (
              <div className="absolute top-full mt-2 right-0 w-64 rounded-xl border-2 border-[#a7f641] bg-[#120520] shadow-[0_0_30px_rgba(130,8,218,0.5)] backdrop-blur-xl p-4 text-center z-50">
                <p className="text-sm text-white/30">No users found</p>
              </div>
            )}
          </div>


          <div className="relative" ref={notifRef}>
            <button
              className="relative p-2 text-[#d5cccc] hover:text-[#a7f641] transition-colors"
              aria-label="Notifications"
              onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileOpen(false); setIsMobileMenuOpen(false); }}
            >
              <Bell size={30} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-[0_0_8px_rgba(239,68,68,0.7)] animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>


            {isNotifOpen && (
              <div className="absolute right-0 mt-3 w-72 sm:w-80 origin-top-right overflow-hidden rounded-xl border-2 border-[#a7f641] bg-[#120520] shadow-[0_0_30px_rgba(130,8,218,0.5)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                  <p className="font-bebas text-lg text-[#a7f641] tracking-wide">Notifications</p>
                  {notifications.length > 0 && (
                    <button
                      onClick={() => clearAll()}
                      className="text-[11px] text-white/40 hover:text-red-400 transition-colors"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <Bell size={24} className="mx-auto mb-2 text-white/20" />
                      <p className="text-sm text-white/30">No notifications</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`mt-0.5 flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full ${notif.type === 'game_invite'
                            ? 'bg-purple-500/20 text-purple-400'
                            : 'bg-[#a7f641]/20 text-[#a7f641]'
                            }`}>
                            {notif.type === 'game_invite' ? <Gamepad2 size={16} /> : <UserPlus size={16} />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-white font-medium">
                              {notif.type === 'game_invite' ? 'Game Invite' : 'Friend Request'}
                            </p>
                            <p className="text-xs text-white/50 mt-0.5">
                              from <span className="text-[#a7f641] font-semibold">{notif.fromUsername || `Player #${notif.from}`}</span>
                            </p>
                            <div className="flex gap-2 mt-2">
                              <button
                                onClick={() => notif.type === 'game_invite' ? handleAcceptGameInvite(notif) : handleAcceptFriendRequest(notif)}
                                className="px-3 py-1 text-xs font-medium rounded-md bg-[#a7f641] text-black hover:bg-[#8ed835] transition-colors shadow-[0_0_8px_rgba(167,246,65,0.3)]"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleDecline(notif)}
                                className="px-3 py-1 text-xs font-medium rounded-md bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-colors"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>


          <div className="relative z-50">
            <button
              onClick={() => { setIsProfileOpen(!isProfileOpen); setIsMobileMenuOpen(false); setIsNotifOpen(false); }}
              className="group relative flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full"
            >
              <Image
                src="/assets/profile.png"
                alt="Profile"
                width={48}
                height={48}
                className="h-full w-full rounded-full object-cover"
              />
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-3 w-44 sm:w-48 origin-top-right overflow-hidden rounded-xl border-2 border-[#a7f641] bg-[#120520] p-1 shadow-[0_0_30px_rgba(130,8,218,0.5)] backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
                <div className="px-4 py-3 border-b border-white/10 mb-1">
                  <p className="font-bebas text-sm text-white/60">Signed in as</p>
                  <p className="font-bebas text-lg text-[#a7f641] tracking-wide">{user.username}</p>
                </div>
                <nav className="flex flex-col gap-1">
                  <Link href="/dashboard" className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[url('/assets/butt.png')] hover:text-black" onClick={() => setIsProfileOpen(false)}>
                    <User size={16} /> Profile
                  </Link>
                  <Link href="/settings" className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[url('/assets/butt.png')] hover:text-black" onClick={() => setIsProfileOpen(false)}>
                    <Settings size={16} /> Settings
                  </Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-4 py-2 text-left text-sm font-medium text-red-400 transition-colors hover:bg-[url('/assets/redbutt.png')] hover:text-black">
                    <LogOut size={16} /> Sign out
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>


        {isMobileMenuOpen && (
          <div className="md:hidden absolute left-0 right-0 top-full z-40 bg-[#0a0010] border-b-2 border-[#8208da]/50 shadow-[0_4px_20px_rgba(130,8,218,0.4)] py-3 px-4 flex flex-col gap-1">
            {navLinks.map(({ href, label, page }) => (
              <Link
                key={page}
                href={href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`font-bebas text-[22px] py-2 px-3 rounded-lg transition-colors hover:text-[#a7f641] hover:bg-white/5 ${activePage === page ? "text-[#a7f641]" : "text-[#d5cccc]"
                  }`}
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
