"use client";
import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import axios from "axios";
import { DeletePopup } from "@/components/settings/DeletePopup";
import { editSchema } from "@/lib/validations";

interface PlayerSettingsProps {
  user: any;
}

export function PlayerSettings({ user }: PlayerSettingsProps) {
  const [activeGame, setActiveGame] = useState("");
  const [username, setUsername] = useState(user?.username || "");
  const [email, setEmail] = useState(user?.email || "");
  const [o_password, setOPassword] = useState("");
  const [password, setPassword] = useState("");
  const [c_password, setCPassword] = useState("");
  const [message, setMessage] = useState("");
  const [vMessage, setVMessage] = useState("");
  const [showDeletePopup, setShowDeletePopup] = useState(false);

  const fetchProfile = async () => {
    try {
        const res = await api.get('/me');
        if (res.data.success) {
            user = res.data.user;
        }
    } catch (err) {
        console.error("Failed to fetch user:", err);
    }
  };

  useEffect(() => {
    if (user)
    {
      setUsername(user.username || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const edit = async () => {
    try {
      const rawData: Record<string, string> = {
        username,
        email,
      };
      if (password && password.trim() !== "") {
        rawData.o_password = o_password;
        rawData.password = password;
        rawData.c_password = c_password;
      }

      const result = editSchema.safeParse(rawData);
      if (!result.success) {
        setMessage(result.error.errors[0].message);
        setVMessage("");
        return;
      }

      const res = await api.post("/edit_user", result.data);

      if (res.data.validation) {
        await fetchProfile();
        setOPassword("");
        setPassword("");
        setCPassword("");
        setVMessage("User info updated successfully");
        setMessage("");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.data?.validation === false) {
          setMessage(`Error: ${error.response.data.error}`);
          setVMessage("");
          return;
        }
      }
    }
  };

  return (
    <div className="bg-[rgba(0,0,0,0.6)] p-4 sm:p-5 md:p-6 rounded-lg border-2 border-[#8208da] shadow-[0_0_20px_rgba(130,8,218,0.3)]">
      <h2 className="font-bebas text-[#a7f641] text-[24px] sm:text-[28px] md:text-[32px] mb-4 sm:mb-5 md:mb-6 leading-none">
        YOUR INFO
      </h2>

      {message && (
        <div className="mb-4 p-2 bg-[rgba(218,8,130,0.2)] border border-[#da0882] rounded-lg">
          <p className="font-bebas text-[#da0882] text-[14px] sm:text-[16px] text-center">{message}</p>
        </div>
      )}
      {vMessage && (
        <div className="mb-4 p-2 bg-[rgba(52,125,56,0.2)] border border-[#39f54c] rounded-lg">
          <p className="font-bebas text-[#4af437] text-[14px] sm:text-[16px] text-center">{vMessage}</p>
        </div>
      )}
      {user?.intra_auth && (
        <div className="mb-4 p-2 bg-[rgba(130,8,218,0.2)] border border-[#8208da] rounded-lg">
          <p className="font-bebas text-[#a7f641] text-[14px] sm:text-[16px] text-center">🔒 Logged in with 42 Intra — You can only update your profile and cover pictures</p>
        </div>
      )}
      <div className="w-full gap-2 mb-4 sm:mb-5 md:mb-6">
        <form>
          <input value={username} onChange={(e) => setUsername(e.target.value)} disabled={!!user?.intra_auth} className={`bg-slate-800 flex-1 mb-4 sm:mb-5 md:mb-6 font-bebas w-full text-[16px] sm:text-[20px] md:text-[25px] py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 md:px-6 rounded-lg text-white ${user?.intra_auth ? 'opacity-40 cursor-not-allowed' : ''}`} placeholder="username"></input>
          <input value={email} onChange={(e) => setEmail(e.target.value)} disabled={!!user?.intra_auth} className={`bg-slate-800 flex-1 mb-4 sm:mb-5 md:mb-6 font-bebas w-full text-[16px] sm:text-[20px] md:text-[25px] py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 md:px-6 rounded-lg text-white ${user?.intra_auth ? 'opacity-40 cursor-not-allowed' : ''}`} placeholder="email"></input>
          <input value={o_password} onChange={(e) => setOPassword(e.target.value)} disabled={!!user?.intra_auth} className={`bg-slate-800 flex-1 mb-4 sm:mb-5 md:mb-6 font-bebas w-full text-[16px] sm:text-[20px] md:text-[25px] py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 md:px-6 rounded-lg text-white ${user?.intra_auth ? 'opacity-40 cursor-not-allowed' : ''}`} placeholder="old password" type="password"></input>
          <input value={password} onChange={(e) => setPassword(e.target.value)} disabled={!!user?.intra_auth} className={`bg-slate-800 flex-1 mb-4 sm:mb-5 md:mb-6 font-bebas w-full text-[16px] sm:text-[20px] md:text-[25px] py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 md:px-6 rounded-lg text-white ${user?.intra_auth ? 'opacity-40 cursor-not-allowed' : ''}`} placeholder="new password" type="password"></input>
          <input value={c_password} onChange={(e) => setCPassword(e.target.value)} disabled={!!user?.intra_auth} className={`bg-slate-800 flex-1 mb-4 sm:mb-5 md:mb-6 font-bebas w-full text-[16px] sm:text-[20px] md:text-[25px] py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 md:px-6 rounded-lg text-white ${user?.intra_auth ? 'opacity-40 cursor-not-allowed' : ''}`} placeholder="comfirm password" type="password"></input>
        </form>
      </div>
      <div>

      </div>



      {!user?.intra_auth && (
      <div className="flex gap-2 mb-4 sm:mb-5 md:mb-6">
        <button
          onClick={edit}
          onMouseEnter={() => setActiveGame("edit")}
          onMouseLeave={() => setActiveGame("")}
          className={`flex-1 font-bebas text-[16px] sm:text-[20px] md:text-[25px] py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 md:px-6 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat ${activeGame === "edit"
            ? "bg-[url('/assets/butt.png')] text-black border-2 border-[#8208da] shadow-[0_0_15px_rgba(130,8,218,0.5)]"
            : "bg-[rgba(255,255,255,0.05)] text-[#d5cccc] border-2 border-white/20 hover:border-white/40"
            }`}
        >
          EDIT
        </button>
      </div>
      )}

      <div className="flex gap-2 mb-4 sm:mb-5 md:mb-6">
        <button
          onClick={() => setShowDeletePopup(true)}
          onMouseEnter={() => setActiveGame("delete")}
          onMouseLeave={() => setActiveGame("")}
          className={`flex-1 font-bebas text-[16px] sm:text-[20px] md:text-[25px] py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 md:px-6 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat ${activeGame === "delete"
            ? "bg-[url('/assets/redbutt.png')] text-black border-2 border-[#8208da] shadow-[0_0_15px_rgba(130,8,218,0.5)]"
            : "bg-[rgba(255,255,255,0.05)] text-[#e42c2c] border-2 border-white/20 hover:border-white/40"
            }`}
        >
          DELETE
        </button>
      </div>

      {showDeletePopup && (
        <DeletePopup onClose={() => setShowDeletePopup(false)} user_id={user?.user_id}>
          {user?.username}
        </DeletePopup>
      )}
    </div>
  );
}