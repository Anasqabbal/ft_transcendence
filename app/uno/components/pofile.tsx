

interface ProfileProps {
    avatar: string | null | undefined;
    active: boolean;
    name:string | null;
  }

  export default function Profile({ avatar, active, name}: ProfileProps) {
    const glow = active ? "rgb(34,197,94)" :  "rgb(255,255,255)";
    const path = active ? "url('./CARDS/borderon.png')" : "url('./CARDS/borderoff.png')"
    return (
      <div
        className="
          relative
          h-[var(--profile-size)]
          w-[var(--profile-size)]
          overflow-visible
        "
        style={ {filter: `drop-shadow(0 0 var(--glow-blur-max) ${glow}`}}
      >
        <div
          className="
            absolute inset-[10%]
            bg-cover bg-center bg-no-repeat
            z-10
          "
          style={{ backgroundImage: `url(${avatar})` }}
        />
        <div
          className="
            absolute inset-0
            bg-cover bg-center bg-no-repeat
            z-20
            pointer-events-none
          "
          style={{ backgroundImage:`${path}`   }}
        />
    <div
      className="
        absolute
        left-1/2
        top-full
        -translate-x-1/2
        font-bebas
        whitespace-nowrap
        leading-none
      "
      style={{
        fontSize: "clamp(0.3rem, 1vmin, 0.7rem)",
        marginTop: "0.25rem",
        color: active ? "#22c55e" : "#ffffff",
        textShadow: active
          ? "0 0 6px rgba(34,197,94,0.8)"
          : "0 0 4px rgba(255,255,255,0.6)",
      }}
    >
      {name}
    </div>

      </div>
    );
  }
