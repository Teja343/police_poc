"use client";

import { useState, useEffect } from "react";
import { chatAPI, ChatSession } from "@/lib/api";
import { SessionChat } from "@/components/ui/session-chat";
import { LandingMenu } from "@/components/LandingMenu";
import { IndexForm } from "@/components/IndexForm";
import SessionIndexInfo from "@/components/SessionIndexInfo";
import IndexPicker from "@/components/IndexPicker";
import { QuickChat } from "@/components/ui/quick-chat";

export function Demo() {
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(
    null
  );
  const [homeMode, setHomeMode] = useState<
    "HOME" | "INDEX" | "CHAT_EXISTING" | "QUICK_CHAT"
  >("HOME");
  const [showIndexInfo, setShowIndexInfo] = useState(false);
  const [showIndexPicker, setShowIndexPicker] = useState(false);
  const [backendStatus, setBackendStatus] = useState<
    "checking" | "connected" | "error"
  >("checking");

  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      await chatAPI.checkHealth();
      setBackendStatus("connected");
    } catch {
      setBackendStatus("error");
    }
  };

  const handleSessionChange = (session: ChatSession) => {
    setCurrentSession(session);
  };

  return (
    <div className="flex h-screen w-full flex-col">
      {homeMode === "HOME" && (
        <div className="flex items-center justify-center h-full">
          <div className="space-y-8 text-center">
            <div className="flex-1 flex flex-col items-center justify-center gap-6">
              <div className="flex items-center gap-4 mb-6">
                <img
                  src="/logo1.png"
                  alt="Andhra Pradesh Police"
                  className="w-20 h-auto"
                />
                <div className="flex flex-col">
                  <span className="text-[#0db4c7] font-medium text-2xl leading-tight">
                    Andhra Pradesh
                  </span>
                  <span className="text-[#0db4c7] font-extrabold text-5xl leading-tight">
                    POLICE
                  </span>
                </div>
              </div>

              <div className="text-center text-2xl font-semibold text-[#0db4c7] select-none">
                What can I help you find today?
              </div>
            </div>
            
            <LandingMenu
              onSelect={(m) => {
                if (m === "CHAT_EXISTING") {
                  setShowIndexPicker(true);
                  return;
                }
                if (m === "QUICK_CHAT") {
                  setHomeMode("QUICK_CHAT");
                  return;
                }
                setHomeMode("INDEX");
              }}
            />
            {/* <div className="flex flex-col items-center gap-3 mt-12 text-sm">
              {backendStatus === "checking" && (
                <span className="text-gray-400">Connecting to backend...</span>
              )}
              {backendStatus === "connected" && (
                <span className="text-green-400">
                  Backend connected • Session chat ready
                </span>
              )}
              {backendStatus === "error" && (
                <span className="text-red-400">
                  Backend offline • Start server
                </span>
              )}
            </div> */}
          </div>
        </div>
      )}

      {homeMode === "CHAT_EXISTING" && currentSession?.id && (
        <SessionChat
          sessionId={currentSession.id}
          onSessionChange={handleSessionChange}
          className="flex-1"
        />
      )}

      {homeMode === "QUICK_CHAT" && (
        <QuickChat
          sessionId={currentSession?.id}
          onSessionChange={handleSessionChange}
          className="flex-1"
        />
      )}

      {homeMode === "INDEX" && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-50">
          <IndexForm
            onClose={() => setHomeMode("HOME")}
            onIndexed={(s) => {
              setHomeMode("CHAT_EXISTING");
              setCurrentSession(s);
            }}
          />
        </div>
      )}

      {showIndexInfo && currentSession?.id && (
        <SessionIndexInfo
          sessionId={currentSession.id}
          onClose={() => setShowIndexInfo(false)}
        />
      )}

      {showIndexPicker && (
        <IndexPicker
          onClose={() => setShowIndexPicker(false)}
          onSelect={async (idxId) => {
            const session = await chatAPI.createSession();
            await chatAPI.linkIndexToSession(session.id, idxId);
            setShowIndexPicker(false);
            setHomeMode("CHAT_EXISTING");
            setCurrentSession(session);
          }}
        />
      )}
    </div>
  );
}