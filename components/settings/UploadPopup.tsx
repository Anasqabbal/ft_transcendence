"use client";
import { useState, useRef, useCallback } from "react";
import Image from "next/image";

interface UploadPopupProps {
    mode: "avatar" | "cover";
    onClose: () => void;
    onUpload: (file: File) => void;
}

export function UploadPopup({ mode, onClose, onUpload }: UploadPopupProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [activeBtn, setActiveBtn] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const acceptTypes =
        mode === "avatar"
            ? "image/png, image/jpeg, image/webp"
            : "image/png, image/jpeg, image/webp, image/gif";

    const handleFile = useCallback((file: File) => {
        setSelectedFile(file);
        const reader = new FileReader();
        reader.onloadend = () => setPreview(reader.result as string);
        reader.readAsDataURL(file);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files[0];
            if (file) handleFile(file);
        },
        [handleFile]
    );

    const handleConfirm = () => {
        if (selectedFile) {
            onUpload(selectedFile);
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative z-10 w-[90vw] max-w-[500px] bg-[rgba(0,0,0,0.9)] border-2 border-[#8208da] shadow-[0_0_30px_rgba(130,8,218,0.4)] rounded-lg p-6 sm:p-8">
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

                <h2 className="font-bebas text-[#a7f641] text-[28px] sm:text-[32px] leading-none mb-6 text-center">
                    {mode === "avatar" ? "UPDATE AVATAR" : "UPDATE COVER"}
                </h2>

                <div
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative cursor-pointer border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-3 transition-all duration-300 min-h-[200px] ${isDragging
                            ? "border-[#a7f641] bg-[rgba(167,246,65,0.1)]"
                            : "border-white/30 bg-[rgba(255,255,255,0.03)] hover:border-[#8208da] hover:bg-[rgba(130,8,218,0.08)]"
                        }`}
                >
                    {preview ? (
                        <div className="relative w-full h-[200px] rounded-md overflow-hidden">
                            <Image
                                src={preview}
                                alt="Preview"
                                fill
                                className={`${mode === "avatar" ? "object-contain" : "object-cover"
                                    }`}
                            />
                        </div>
                    ) : (
                        <>
                            <svg
                                className="w-12 h-12 text-white/40"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                            <p className="font-bebas text-white/50 text-[18px] sm:text-[20px] text-center">
                                DRAG & DROP OR CLICK TO BROWSE
                            </p>
                            <p className="font-bebas text-white/30 text-[14px]">
                                {mode === "avatar"
                                    ? "PNG, JPG, WEBP"
                                    : "PNG, JPG, WEBP, GIF"}
                            </p>
                        </>
                    )}
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept={acceptTypes}
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFile(file);
                    }}
                />

                {selectedFile && (
                    <p className="font-bebas text-white/60 text-[14px] mt-3 text-center truncate">
                        {selectedFile.name}
                    </p>
                )}
                <div className="flex gap-3 mt-6">
                    {preview && (
                        <button
                            onClick={() => {
                                setPreview(null);
                                setSelectedFile(null);
                                if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="flex-1 font-bebas text-[16px] sm:text-[20px] py-2.5 px-4 rounded-lg transition-all duration-300 bg-[rgba(255,255,255,0.05)] text-[#d5cccc] border-2 border-white/20 hover:border-white/40"
                        >
                            CLEAR
                        </button>
                    )}
                    <button
                        onClick={handleConfirm}
                        onMouseEnter={() => setActiveBtn("upload")}
                        onMouseLeave={() => setActiveBtn("")}
                        disabled={!selectedFile}
                        className={`flex-1 font-bebas text-[16px] sm:text-[20px] py-2.5 px-4 rounded-lg transition-all duration-300 bg-cover bg-center bg-no-repeat ${!selectedFile
                                ? "opacity-40 cursor-not-allowed bg-[rgba(255,255,255,0.05)] text-[#d5cccc] border-2 border-white/20"
                                : activeBtn === "upload"
                                    ? "bg-[url('/assets/butt.png')] text-black border-2 border-[#8208da] shadow-[0_0_15px_rgba(130,8,218,0.5)]"
                                    : "bg-[rgba(255,255,255,0.05)] text-[#a7f641] border-2 border-[#a7f641]/40 hover:border-[#a7f641]/70"
                            }`}
                    >
                        UPLOAD
                    </button>
                </div>
            </div>
        </div>
    );
}
