"use client";

import { useState } from "react";
import { SessionSidebar } from "@/components/ui/session-sidebar";
import { useRouter } from "next/navigation";

interface LayoutShellProps {
  children: React.ReactNode;
}

export function LayoutShell({ children }: LayoutShellProps) {
  const router = useRouter();
  const [currentSessionId, setCurrentSessionId] = useState<
    string | undefined
  >();
  const [sidebarRef, setSidebarRef] = useState<{
    refreshSessions: () => Promise<void>;
  } | null>(null);
  const [collapsed, setCollapsed] = useState(true); // track sidebar collapse

  const handleSessionSelect = (sessionId: string) => {
    router.push(`/?id=${sessionId}`);
    setCurrentSessionId(sessionId);
  };

  const handleNewSession = () => {
    router.push("/");
    setCurrentSessionId(undefined);
  };

  const handleSessionDelete = (deletedSessionId: string) => {
    if (currentSessionId === deletedSessionId) setCurrentSessionId(undefined);
        router.push("/");
  };

  const sidebarWidth = collapsed ? 64 : 256;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <aside
        className="fixed left-0 top-0 h-screen transition-all duration-300"
        style={{ width: sidebarWidth }}
      >
        <SessionSidebar
          currentSessionId={currentSessionId}
          onSessionSelect={handleSessionSelect}
          onNewSession={handleNewSession}
          onSessionDelete={handleSessionDelete}
          onSessionCreated={setSidebarRef}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />
      </aside>

      <div
        className="flex-1 flex flex-col h-screen w-full overflow-hidden transition-all duration-300"
        style={{ marginLeft: sidebarWidth }}
      >
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}