"use client";

import React, { useState, useEffect } from "react";
import { ChatInput } from "@/components/ui/chat-input";
import { chatAPI, ChatMessage } from "@/lib/api";
import { ConversationPage } from "@/components/ui/conversation-page";
import { ChatSettingsModal } from "@/components/ui/chat-settings-modal";
import { useRouter, useSearchParams } from "next/navigation";

interface QuickChatProps {
  sessionId?: string;
  onSessionChange?: (s: any) => void;
  className?: string;
}

export function QuickChat({
  sessionId: externalSessionId,
  onSessionChange,
  className = "",
}: QuickChatProps) {
     const apiService = chatAPI;
     const router = useRouter();
    const searchParams = useSearchParams();
  const queryId = searchParams.get("id");
  const [urlId, setUrlId] = useState<string | null>(queryId);
console.log("urlId",urlId)
  useEffect(() => {
    setUrlId(queryId);
  }, [queryId]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>(
    externalSessionId
  );
  const [generationModels, setGenerationModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [showSettings, setShowSettings] = useState(false);
  const api = chatAPI;

  useEffect(() => {
    const activeId = urlId || externalSessionId;
    if (activeId) {
      setSessionId(activeId);
      (async () => {
        try {
          const data = await api.getSession(activeId);
          const msgs: ChatMessage[] = data.messages.map((m: any) =>
            api.convertDbMessage(m)
          );
          setMessages(msgs);
          if (onSessionChange && urlId) onSessionChange(data);
          console.log("data",data)
        } catch (err: any) {
          console.log("Failed to load messages for session", err);
          if (err?.response?.status === 404) {
            router.push("/"); // Redirect on 404
          } else {
            setMessages([]);
          }
        }
      })();
    }
  }, [urlId, externalSessionId]);

  useEffect(() => {
    (async () => {
      try {
        const resp = await api.getModels();
        setGenerationModels(resp.generation_models || []);
        if (resp.generation_models?.length > 0) {
          const def = resp.generation_models.find(
            (m: string) => m === "qwen3:8b"
          );
          setSelectedModel(def || resp.generation_models[0]);
        }
      } catch (e) {
        console.warn("Failed to load models", e);
      }
    })();
  }, [api]);

  const sendMessage = async (content: string, _files?: any) => {
    if (!content.trim()) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      content,
      sender: "user",
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    let activeSessionId = urlId;
    console.log("activeSessionId",activeSessionId)
    if (!activeSessionId) {
      try {
        const newSess = await api.createSession("Quick Chat");
        activeSessionId = newSess.id;
        setSessionId(activeSessionId);
        if (onSessionChange) onSessionChange(newSess);
      } catch (err) {
        console.error("Failed to create quick-chat session", err);
      }
    } else {
      await apiService.streamSessionMessage(
            {
              query: messages,
              session_id: activeSessionId,
              table_name: "text_pages_ae2deeea-7309-4ec2-a351-6b32d8be0d20",
              // composeSubAnswers = true,
              // decompose: enableDecompose,
              // aiRerank: enableAiRerank,
              // contextExpand: enableContextExpand,
              // verify: enableVerify,
              // model: selectedModel,
              // // ✨ NEW RETRIEVAL PARAMETERS
              // retrievalK,
              // contextWindowSize,
              // rerankerTopK,
              // searchType,
              // forceRag: forceDocs,
              // provencePrune,
            }
          )
    }

    try {
      const history = api.messagesToHistory(messages);
      const resp = await api.sendMessage({
        message: content,
        conversation_history: history,
        model: selectedModel,
      });

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        content: resp.response,
        sender: "assistant",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Quick chat failed", err);
    } finally {
      setIsLoading(false);
    }
  };

  const showEmptyState = messages.length === 0 && !isLoading;

  return (
    <div
      className={`flex flex-col h-full bg-white dark:bg-[#0d0d0d] dark:border-gray-700 ${className}`}
    >
      {showEmptyState ? (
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

          {/* Heading */}
          <div className="text-center text-2xl font-semibold text-[#0db4c7] select-none">
            What can I help you find today?
          </div>
          <div className="w-full max-w-2xl px-4">
            <ChatInput
              onSendMessage={sendMessage}
              disabled={isLoading}
              placeholder="Ask anything…"
              onOpenSettings={() => setShowSettings(true)}
              className="bg-white dark:bg-[#0d0d0d] p-4"
            />
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-4 dark:bg-[#1a1a1a]">
            <ConversationPage messages={messages} isLoading={isLoading} />
          </div>
          <ChatInput
            onSendMessage={sendMessage}
            disabled={isLoading}
            placeholder="Ask anything…"
            onOpenSettings={() => setShowSettings(true)}
            className="  bg-white dark:bg-[#0d0d0d] p-4"
          />
        </>
      )}
      {showSettings && (
        <ChatSettingsModal
          onClose={() => setShowSettings(false)}
          options={[
            {
              type: "dropdown",
              label: "LLM model",
              value: selectedModel,
              setter: setSelectedModel,
              options: generationModels.map((m) => ({ value: m, label: m })),
            },
          ]}
        />
      )}
    </div>
  );
}