import { Color } from "@/app/uno/logic/types";
interface UnoButtonProps {
    onClickButton?: () => void;
    currentcolor:Color;
  }

  const GLOW_COLOR: Record<Color, string> = {
    red: "rgb(239,68,68)",
    blue: "rgb(59,130,246)",
    green: "rgb(34,197,94)",
    yellow: "rgb(250,204,21)",
    wild: ""
  };

  export default function UnoButton({ onClickButton, currentcolor }: UnoButtonProps) {
    return (
      <div
        onClick={onClickButton}
        className="
          relative
          w-[var(--uno-w)]
          h-[var(--uno-w)]
          overflow-visible
        "
      >
        <div
          className="
          overflow-visible
            absolute
            top-1/2 left-1/2
            -translate-x-1/2 -translate-y-1/2
            w-2/3 h-2/3
            rounded-full
            z-10
          "
          style={{
            border: `clamp(1px, 0.2vmin, 2px) solid white`,
            boxShadow: `
              0 0 var(--glow-blur-max) ${GLOW_COLOR[currentcolor]}
            `,
          }}
        /> 
        <div
          className="
            absolute
          cursor-pointer
            top-1/2 left-1/2
            -translate-x-1/2 -translate-y-1/2
            w-2/3 h-2/3

            bg-cover bg-center bg-no-repeat
            z-20
            transition-transform
            hover:scale-105
            active:scale-95
          "
          style={{ backgroundImage: `url('./CARDS/ccbutton${currentcolor}.png')` }}
        />
      </div>
    );
  }

