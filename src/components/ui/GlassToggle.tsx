"use client";
import React from "react";

interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
}

export function GlassToggle({ checked, onChange }: Props) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`
        w-12 h-6 rounded-full relative 
        ${checked ? "bg-green-500/70" : "bg-gray-200 dark:bg-gray-700/30"} 
        transition-colors duration-200
        flex items-center px-0.5
      `}
    >
      <span
        className={`
          bg-white w-5 h-5 rounded-full shadow-md 
          transform transition-transform duration-200
          ${checked ? "translate-x-6" : "translate-x-0"}
        `}
      />
    </button>
  );
}
