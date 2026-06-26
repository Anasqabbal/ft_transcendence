"use client";
import React, { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import axios from "axios";

interface DeletePopupProps {
    onClose: () => void;
    user_id?: number;
    children?: React.ReactNode;
}

export function DeletePopup({ onClose, user_id }: DeletePopupProps) {
    const [password, setPassword] = useState("");
    const [activeBtn, setActiveBtn] = useState("");
    const [error, setError] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);
    const router = useRouter();

    const handleDelete = async () => {
        if (!password.trim()) {
            setError("Please enter your password");
            return;
        }

        setIsDeleting(true);
        setError("");

        try {
            await api.delete("/delete_user", { data: { password, user_id } });
            router.push("/user-m");
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                if (err.response?.data?.error) {
                    setError(err.response.data.error);
                } else {
                    setError("Failed to delete account");
                }
            } else {
                setError("Something went wrong");
            }
            setIsDeleting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">

            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative z-10 w-[90vw] max-w-[460px] bg-[rgba(0,0,0,0.9)] border-2 border-[#8208da] shadow-[0_0_30px_rgba(130,8,218,0.4)] rounded-lg p-6 sm:p-8">
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 z-20 transition-transform duration-200 hover:scale-110"
                >
                    <img
                        src="/assets/X.png"
                        alt="Close"
                        className="w-10 h-10 object-contain"
                    />
                </button>

                <h2 className="font-bebas text-[#e42c2c] text-[28px] sm:text-[32px] leading-none mb-2 text-center">
                    ARE YOU SURE?
                </h2>

                <p className="font-bebas text-white/50 text-[16px] sm:text-[18px] text-center mb-6">
                    THIS ACTION CANNOT BE UNDONE. ENTER YOUR PASSWORD TO CONFIRM.
                </p>

                {error && (
                    <div className="mb-4 p-2 bg-[rgba(218,8,130,0.2)] border border-[#da0882] rounded-lg">
                        <p className="font-bebas text-[#da0882] text-[14px] sm:text-[16px] text-center">
                            {error}
                        </p>
                    </div>
                )}

                <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    placeholder="ENTER YOUR PASSWORD"
                    className="bg-slate-800 w-full font-bebas text-[16px] sm:text-[20px] py-2.5 px-4 rounded-lg text-white mb-6 border-2 border-transparent focus:border-[#e42c2c] focus:outline-none transition-colors duration-300"
                    onKeyDown={(e) => {
                        if (e.key === "Enter") handleDelete();
                    }}
                />
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        onMouseEnter={() => setActiveBtn("cancel")}
                        onMouseLeave={() => setActiveBtn("")}
                        className={`flex-1 font-bebas text-[16px] sm:text-[20px] py-2.5 px-4 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat ${activeBtn === "cancel"
                                ? "bg-[url('/assets/butt.png')] text-black border-2 border-[#8208da] shadow-[0_0_15px_rgba(130,8,218,0.5)]"
                                : "bg-[rgba(255,255,255,0.05)] text-[#d5cccc] border-2 border-white/20 hover:border-white/40"
                            }`}
                    >
                        CANCEL
                    </button>

                    <button
                        onClick={handleDelete}
                        onMouseEnter={() => setActiveBtn("delete")}
                        onMouseLeave={() => setActiveBtn("")}
                        disabled={isDeleting}
                        className={`flex-1 font-bebas text-[16px] sm:text-[20px] py-2.5 px-4 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat ${isDeleting
                                ? "opacity-50 cursor-not-allowed bg-[rgba(255,255,255,0.05)] text-[#e42c2c] border-2 border-white/20"
                                : activeBtn === "delete"
                                    ? "bg-[url('/assets/redbutt.png')] text-black border-2 border-[#8208da] shadow-[0_0_15px_rgba(130,8,218,0.5)]"
                                    : "bg-[rgba(255,255,255,0.05)] text-[#e42c2c] border-2 border-[#e42c2c]/40 hover:border-[#e42c2c]/70"
                            }`}
                    >
                        {isDeleting ? "DELETING..." : "CONFIRM DELETE"}
                    </button>
                </div>
            </div>
        </div>
    );
}
