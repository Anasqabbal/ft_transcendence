"use client";
import "./css/typing.css"

export default function Typing3dots() {
  return (
    <div className="flex justify-start my-[1.5%] ml-[1%]">
      <div className="bg-gray-900 rounded-t-lg rounded-e-lg px-4 py-2 w-16">
        <div className="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div> 
    </div>
  );
}