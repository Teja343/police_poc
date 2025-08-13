"use client";

import { useEffect, useState } from 'react';
import { chatAPI } from '@/lib/api';

interface Props {
  onSelect: (indexId: string) => void;
  onClose: () => void;
}

export default function IndexPicker({ onSelect, onClose }: Props) {
  const [indexes, setIndexes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await chatAPI.listIndexes();
        setIndexes(data.indexes);
      } catch (e: any) {
        setError(e.message || 'Failed to load indexes');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = indexes.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));

  async function handleDelete(idxId: string, name: string) {
    if (!confirm(`Delete index "${name}"? This cannot be undone.`)) return;
    try {
      await chatAPI.deleteIndex(idxId);
      setIndexes(prev => prev.filter(i => i.id !== idxId));
      setMenuOpenId(null);
    } catch (e: any) {
      alert(e.message || 'Failed to delete index');
    }
  }

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if ((e.target as Element).closest('.index-row-menu') === null) {
        setMenuOpenId(null);
      }
    }
    if (menuOpenId) {
      document.addEventListener('click', handleOutside);
    }
    return () => document.removeEventListener('click', handleOutside);
  }, [menuOpenId]);

  return (
    <div className="fixed inset-0 bg-black/30 dark:bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-xl max-h-full overflow-y-auto p-6 text-gray-900 dark:text-gray-100 space-y-6 shadow-2xl border border-gray-200 dark:border-gray-800">
        
        <h2 className="text-2xl font-bold mb-4 tracking-tight border-b border-gray-200 dark:border-gray-700 pb-3">
          Select an Index
        </h2>

        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search…"
          className="w-full px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {loading && <p className="text-sm text-gray-500 dark:text-gray-400">Loading…</p>}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {!loading && !error && (
          <ul className="space-y-2">
            {filtered.map(idx => (
              <li key={idx.id}>
                <div className="relative group">
                  <button
                    onClick={() => onSelect(idx.id)}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition flex justify-between items-center pr-10 text-gray-900 dark:text-gray-100"
                  >
                    <span className="font-medium truncate max-w-[60%]">{idx.name}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{idx.documents?.length || 0} files</span>
                  </button>

                  <button
                    onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpenId === idx.id ? null : idx.id); }}
                    title="More actions"
                    className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 text-gray-400 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white transition text-lg font-bold"
                  >
                    …
                  </button>

                  {menuOpenId === idx.id && (
                    <div className="index-row-menu absolute right-0 top-full mt-1 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg shadow-lg py-1 w-32 text-sm z-50">
                      <button
                        onClick={() => { onSelect(idx.id); setMenuOpenId(null); }}
                        className="block w-full text-left px-4 py-2 hover:bg-gray-200 dark:hover:bg-gray-700"
                      >
                        Open
                      </button>
                      <button
                        onClick={() => handleDelete(idx.id, idx.name)}
                        className="block w-full text-left px-4 py-2 hover:bg-red-100 dark:hover:bg-red-700 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
            {filtered.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">No indexes found.</p>}
          </ul>
        )}

        <div className="flex justify-end pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#0db4c7] hover:bg-[#0aa0b3] text-white rounded-lg font-medium text-sm shadow-sm transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
