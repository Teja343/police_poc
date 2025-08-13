"use client";
import React, { InputHTMLAttributes } from 'react';

export function GlassInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full border border-gray-500 rounded bg-white hover:bg-white focus:bg-white/10 px-2 py-1 text-sm font-sans text-gray-800 outline-none focus:ring-2 focus:ring-black/20 transition ${props.className || ''}`}
    />
  );
} 