export default function Chat() {
    return (
        <div className="h-full flex flex-col items-center justify-center text-white/30 gap-4 px-4">
            <div className="relative">
                <svg className="w-14 h-14 sm:w-18 sm:h-18 opacity-50 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <div className="absolute inset-0 blur-xl bg-[#a7f641]/10 rounded-full animate-pulse" />
            </div>
            <div className="text-center">
                <p className="font-bebas text-[20px] sm:text-[24px] tracking-[0.2em] text-[#a7f641]/60">Select a Conversation</p>
                <p className="text-xs sm:text-sm text-white/20 mt-2">Choose someone from your friends to start chatting</p>
            </div>
        </div>
    );
}