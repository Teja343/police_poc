"use client";

import { Button } from "@/components/ui/button";
import { chatAPI, ChatSession } from "@/lib/api";
import { motion } from "framer-motion";
import { Book, Search, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { IndexForm } from "@/components/IndexForm";
import IndexPicker from "@/components/IndexPicker";

interface ContentItem {
  id: string;
  name: string;
  description: string;
  document_count: number;
}

const KnowledgeBaseList = () => {
  const router = useRouter();
  const [contentData, setContentData] = useState<ContentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [showIndexForm, setShowIndexForm] = useState(false);
  const [showIndexPicker, setShowIndexPicker] = useState(false);

  // Current session after chat selection
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await chatAPI.listIndexes();
        setContentData(data.indexes);
      } catch (e: any) {
        setError(e.message || "Failed to load indexes");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredContent = contentData.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleIndexed = (session: ChatSession) => {
    setShowIndexForm(false);
    setCurrentSession(session);
    router.push(`/knowledgebase/${session.id}`);
  };

  return (
    <div className="space-y-6 p-4 relative">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setShowIndexPicker(true)}
            className="flex items-center gap-2 px-5 py-2 bg-[#0db4c7] hover:bg-[#0aa0b3] text-white rounded-lg font-medium text-sm shadow-sm transition-all"
          >
            <div>Chat With Knowledge Base</div>
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowIndexForm(true)}
            className="flex items-center gap-2 px-5 py-2 bg-[#0db4c7] hover:bg-[#0aa0b3] text-white rounded-lg font-medium text-sm shadow-sm transition-all"
          >
            <Plus className="h-4 w-4" />
            <div>Add Knowledge Base</div>
          </button>
        </div>
      </div>

      {loading && <p>Loading indexes...</p>}
      {error && <p className="text-red-500">{error}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredContent.map((item, index) => (
          <motion.div
            key={index}
            className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="space-y-2">
              <h3 className="h-auto p-0 text-left text-black font-medium">
                {item.name}
              </h3>
              <p className="flex items-start text-sm text-gray-600">
                <Book className="mt-0.5 mr-2 h-4 w-4 flex-shrink-0" />
                {item.description}
              </p>
              <p className="text-sm text-gray-500">
                Files: {item.document_count}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {showIndexForm && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-50">
          <IndexForm onClose={() => setShowIndexForm(false)} onIndexed={handleIndexed} />
        </div>
      )}

      {showIndexPicker && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-50">
          <IndexPicker
            onClose={() => setShowIndexPicker(false)}
            onSelect={async (indexId: string) => {
              const session = await chatAPI.createSession();
              await chatAPI.linkIndexToSession(session.id, indexId);
              setCurrentSession(session);
              setShowIndexPicker(false);
              // router.push(`/knowledgebase/${session.id}`);
            }}
          />
        </div>
      )}
    </div>
  );
};

export default KnowledgeBaseList;
