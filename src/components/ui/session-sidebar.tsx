"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import {
  Plus,
  MessageSquare,
  MoreVertical,
  BookOpenText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatSession, chatAPI } from "@/lib/api";
import { useRouter } from "next/navigation";

interface SessionSidebarRef {
  refreshSessions: () => Promise<void>;
}

interface SessionSidebarProps {
  currentSessionId?: string;
  onSessionSelect: (sessionId: string) => void;
  onNewSession: () => void;
  onSessionDelete?: (sessionId: string) => void;
  onSessionCreated?: (ref: SessionSidebarRef) => void;
  className?: string;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export function SessionSidebar({
  currentSessionId,
  onSessionSelect,
  onNewSession,
  onSessionDelete,
  onSessionCreated,
  className = "",
  collapsed,
  setCollapsed,
}: SessionSidebarProps) {
  const router = useRouter();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = React.useCallback(async () => {
    try {
      setError(null);
      const response = await chatAPI.getSessions();
      setSessions(response.sessions);
    } catch (error) {
      console.error("Failed to load sessions:", error);
      setError("Failed to load sessions");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshSessions = React.useCallback(async () => {
    await loadSessions();
  }, [loadSessions]);

  React.useEffect(() => {
    if (onSessionCreated) onSessionCreated({ refreshSessions });
  }, [onSessionCreated, refreshSessions]);

  const handleDeleteSession = async (
    sessionId: string,
    event: React.MouseEvent
  ) => {
    event.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation?")) return;
    try {
      await chatAPI.deleteSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (currentSessionId === sessionId && onSessionDelete)
        onSessionDelete(sessionId);
    } catch (error) {
      console.error("Failed to delete session:", error);
      setError("Failed to delete session");
    }
  };

  // const handleRenameSession = async (
  //   sessionId: string,
  //   event: React.MouseEvent
  // ) => {
  //   event.stopPropagation();
  //   const current = sessions.find((s) => s.id === sessionId);
  //   const newTitle = prompt("Enter new title", current?.title || "");
  //   if (!newTitle || newTitle.trim() === "" || newTitle === current?.title)
  //     return;
  //   try {
  //     const result = await chatAPI.renameSession(sessionId, newTitle.trim());
  //     setSessions((prev) =>
  //       prev.map((s) => (s.id === sessionId ? result.session : s))
  //     );
  //     if (currentSessionId === sessionId) onSessionSelect(sessionId);
  //     setMenuOpenId(null);
  //   } catch (error) {
  //     console.error("Failed to rename session:", error);
  //     setError("Failed to rename session");
  //   }
  // };

  const truncateTitle = (title: string, maxLength: number = 25) =>
    title.length > maxLength ? title.substring(0, maxLength) + "..." : title;

  return (
    <div
      className={`h-full flex flex-col bg-[#0db4c7] backdrop-blur-md border-r border-white/20 shadow-lg transition-all duration-200 ${
        collapsed ? "w-16" : "w-56"
      } ${className}`}
    >
      <div className="p-3 border-t border-white/20 flex justify-center">
        <Button
          size="sm"
          onClick={() => setCollapsed(!collapsed)}
          className="h-9 w-9 p-0 bg-white/20 hover:bg-white/30 text-white font-medium rounded-md transition"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "▶" : "◀"}
        </Button>
      </div>
      <div
        className={`flex flex-col p-4 border-b border-white/20 gap-2 ${
          collapsed ? "items-center" : ""
        }`}
      >
        <button
          onClick={() => router.push("/knowlegde")}
          className={`flex items-center gap-2 text-white font-semibold hover:text-white/80 transition ${
            collapsed ? "justify-center" : ""
          }`}
          title="Knowledge Base"
        >
          <BookOpenText size={20} />
          {!collapsed && "Knowledge Base"}
        </button>
      </div>

      <div
        className={`p-4 border-b border-white/20 flex ${
          collapsed ? "justify-center" : "flex-col gap-2"
        }`}
      >
        <Button
          onClick={onNewSession}
          size="sm"
          className={`flex items-center gap-2 h-9 bg-white/20 hover:bg-white/30 text-white font-medium rounded-md transition ${
            collapsed ? "justify-center w-10 p-0" : ""
          }`}
          title="New Chat"
        >
          <Plus size={16} />
          {!collapsed && "New Chat"}
        </Button>
      </div>

      {!collapsed && (
        <ScrollArea className="flex-1 min-h-0 overflow-y-auto p-2">
          {error && (
            <div className="mb-4 p-3 bg-red-900/30 text-red-200 text-sm rounded-lg flex items-center justify-between">
              {error}
              <Button
                onClick={loadSessions}
                size="sm"
                className="ml-2 h-6 px-2 text-xs bg-red-800/40 hover:bg-red-700/50"
              >
                Retry
              </Button>
            </div>
          )}

          {isLoading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="h-12 bg-white/10 rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-8 text-white/70">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs mt-1">Start a new chat to begin</p>
            </div>
          ) : (
            <div className="space-y-1">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className={`relative group rounded-md transition-colors ${
                    currentSessionId === session.id
                      ? "bg-white/20 text-white border-l-2 border-white"
                      : "hover:bg-white/10 text-white/80"
                  }`}
                >
                  <button
                    onClick={() => onSessionSelect(session.id)}
                    className="w-full pl-3 pr-8 py-2 text-left text-sm"
                  >
                    <p className="truncate">{truncateTitle(session.title)}</p>
                  </button>

                  <div className="absolute right-2 top-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpenId(
                          menuOpenId === session.id ? null : session.id
                        );
                      }}
                      className="p-1 text-white/60 hover:text-white transition opacity-0 group-hover:opacity-100"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {menuOpenId === session.id && (
                      <div className="absolute right-0 top-full text-gray-800 mt-1 bg-white backdrop-blur-md border border-gray-200 rounded shadow-lg py-1 w-32 text-sm z-50">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSessionSelect(session.id);
                            setMenuOpenId(null);
                          }}
                          className="block border-b border-gray-200 w-full text-left px-4 py-2 hover:bg-gray-200"
                        >
                          Open
                        </button>
                        {/* <button
                          onClick={(e) => handleRenameSession(session.id, e)}
                          className="block w-full text-left px-4 py-2 hover:hover:bg-gray-200 border-b border-gray-200"
                        >
                          Rename
                        </button> */}
                        <button
                          onClick={(e) => handleDeleteSession(session.id, e)}
                          className="block w-full text-left px-4 py-2 hover:bg-red-700 text-red-400 rounded-md"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      )}

      {!collapsed && sessions.length > 0 && (
        <div className="p-4 border-t border-white/20 text-xs text-white/80 flex justify-between bg-[#0db4c7]/30 backdrop-blur-md">
          <span>{sessions.length} conversations</span>
          <span>
            {sessions.reduce((sum, s) => sum + s.message_count, 0)} messages
          </span>
        </div>
      )}
    </div>
  );
}