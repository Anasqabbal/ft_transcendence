type FriendsProps = {
  onSelectFriend: (friendId: number, otherUser: any) => void;
  listUsersSearched: any[] | null;
  unreadCounts?: Record<number, number>;
  selectedFriendId?: number | null;
};

export default function Friends({ onSelectFriend, listUsersSearched, unreadCounts = {}, selectedFriendId = null }: FriendsProps) {

  return (
    <div className="flex flex-col gap-1.5 p-2">
      {listUsersSearched && listUsersSearched.length > 0
        ? listUsersSearched.map((el) => {
          const isSelected = selectedFriendId === el.user_id;
          return (
            <div
              key={el.user_id}
              className={`group flex items-center gap-3 p-2.5 rounded-lg cursor-pointer
                         transition-all duration-300 ease-out
                         bg-cover bg-center bg-no-repeat
                         ${isSelected
                  ? "bg-[url('/assets/bguser.png')] border-l-[3px] border-l-[#a7f641] shadow-[0_0_15px_rgba(167,246,65,0.15)]"
                  : "hover:bg-[url('/assets/bguser.png')]"
                }`}
              onClick={() => onSelectFriend(el.user_id, el)}
            >
              <div className="relative flex-shrink-0">
                <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 overflow-hidden bg-black
                                transition-all duration-300
                                ${isSelected
                    ? "border-[#a7f641] shadow-[0_0_12px_rgba(167,246,65,0.4)]"
                    : "border-[#8208da] group-hover:border-[#a7f641] group-hover:shadow-[0_0_12px_rgba(167,246,65,0.4)]"
                  }`}>
                  <img src={el.avatar || "/assets/logo.png"} alt={el.username} className="w-full h-full object-cover" />
                </div>
              </div>

              <span className={`font-bebas text-[16px] sm:text-[18px] tracking-widest truncate flex-1
                               transition-all duration-300
                               ${isSelected
                  ? "text-[#a7f641] tracking-[0.2em]"
                  : "text-white/80 group-hover:text-[#a7f641] group-hover:tracking-[0.2em]"
                }`}>
                {el.username}
              </span>

              {unreadCounts[el.user_id] > 0 && (
                <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full
                                 bg-[#a7f641] text-[12px] font-bebas font-bold text-black px-2
                                 shadow-[0_0_12px_rgba(167,246,65,0.6)]
                                 animate-pulse">
                  {unreadCounts[el.user_id] > 9 ? '9+' : unreadCounts[el.user_id]}
                </span>
              )}
            </div>
          );
        })
        : null}
    </div>
  );
}