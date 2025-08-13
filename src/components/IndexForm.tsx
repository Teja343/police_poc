"use client";
import { useState } from 'react';
import { GlassInput } from '@/components/ui/GlassInput';
import { GlassToggle } from '@/components/ui/GlassToggle';
import { AccordionGroup } from '@/components/ui/AccordionGroup';
import { ModelSelect } from '@/components/ModelSelect';
import { chatAPI, ChatSession } from '@/lib/api';
import { InfoTooltip } from '@/components/ui/InfoTooltip';

interface Props {
  onClose: () => void;
  onIndexed?: (session: ChatSession) => void;
}

export function IndexForm({ onClose, onIndexed }: Props) {
  const [files, setFiles] = useState<FileList | null>(null);
  const [indexName, setIndexName] = useState('');
  const [chunkSize, setChunkSize] = useState(512);
  const [chunkOverlap, setChunkOverlap] = useState(64);
  const [windowSize, setWindowSize] = useState(5);
  const [enableEnrich, setEnableEnrich] = useState(true);
  const [retrievalMode, setRetrievalMode] = useState<'hybrid' | 'vector' | 'fts'>('hybrid');
  const [embeddingModel, setEmbeddingModel] = useState<string>();
  const DEFAULT_LLM = 'qwen3:0.6b';
  const [enrichModel, setEnrichModel] = useState<string>(DEFAULT_LLM);
  const [overviewModel, setOverviewModel] = useState<string>(DEFAULT_LLM);
  const [batchSizeEmbed, setBatchSizeEmbed] = useState(64);
  const [batchSizeEnrich, setBatchSizeEnrich] = useState(64);
  const [loading, setLoading] = useState(false);
  const [enableLateChunk, setEnableLateChunk] = useState(false);
  const [enableDoclingChunk, setEnableDoclingChunk] = useState(true);

  const handleSubmit = async () => {
    if (!files) return;
    setLoading(true);
    try {
      const { index_id } = await chatAPI.createIndex(indexName);
      await chatAPI.uploadFilesToIndex(index_id, Array.from(files));
      await chatAPI.buildIndex(index_id, { 
        latechunk: enableLateChunk, 
        doclingChunk: enableDoclingChunk,
        chunkSize,
        chunkOverlap,
        retrievalMode: retrievalMode==='fts' ? 'bm25' : retrievalMode,
        windowSize,
        enableEnrich,
        embeddingModel,
        enrichModel,
        overviewModel,
        batchSizeEmbed,
        batchSizeEnrich
      });
      const session = await chatAPI.createSession(indexName);
      await chatAPI.linkIndexToSession(session.id, index_id);
      if (onIndexed) onIndexed(session);
    } catch (e) {
      console.error('Createing a Knowledge Base failed', e);
      setLoading(false);
      alert('Createing a Knowledge Base. See console for details.');
    }
  };

  return (
    <div className="relative bg-white rounded-xl p-6 w-full max-w-[640px] max-h-[90vh] overflow-y-auto text-gray-900 space-y-6 shadow-lg">
      {loading && (
        <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center rounded-xl z-20">
          <div className="w-10 h-10 border-4 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-sm text-gray-700">Createing a Knowledge Base this may take a moment</p>
        </div>
      )}

      <h2 className="text-lg font-semibold text-gray-800">Create new Knowledge Base</h2>

      <div>
        <label className="block text-xs uppercase tracking-wide text-gray-600 mb-1">Knowledge Base name</label>
        <GlassInput placeholder="My Knowledge Base docs" value={indexName} onChange={(e)=>setIndexName(e.target.value)} />
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-wide text-gray-600 mb-1">Files</label>
          <label
            htmlFor="file-upload"
            className="flex flex-col items-center justify-center w-full h-32 border border-dashed border-gray-300 rounded cursor-pointer hover:border-gray-400 transition"
            onDragOver={(e)=>e.preventDefault()}
            onDrop={(e)=>{e.preventDefault(); if(e.dataTransfer.files) setFiles(e.dataTransfer.files)}}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-2 text-gray-400">
              <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>
              <polyline points="7 10 12 5 17 10"/>
              <line x1="12" y1="5" x2="12" y2="16"/>
            </svg>
            <span className="text-xs text-gray-500">Drag & Drop documents here or click to browse</span>
            <input id="file-upload" type="file" accept="application/pdf,.docx,.doc,.html,.htm,.md,.txt" multiple className="hidden" onChange={(e)=>setFiles(e.target.files)} />
          </label>
          {files && <p className="mt-1 text-xs text-green-600">{files.length} file(s) selected</p>}
        </div>

        <div>
          <label className="flex items-center gap-1 text-xs uppercase tracking-wide text-gray-600 mb-1">Retrieval mode <InfoTooltip text="Choose how chunks are found. Hybrid combines full-text search with vectors; FTS uses textual matching only; Vector relies purely on dense similarity." /></label>
          <div className="flex gap-3">
            {(['hybrid','vector','fts'] as const).map((m)=>(<button key={m} onClick={()=>setRetrievalMode(m)} className={`px-3 py-1 rounded text-xs font-sans ${retrievalMode===m?'bg-gray-200':'bg-gray-100 hover:bg-gray-200'}`}>{m==='fts' ? 'FTS' : m}</button>))}
          </div>
          <div className="grid grid-cols-2 gap-4 mt-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Late-chunk vectors <InfoTooltip text="Split chunks into sub-vectors to improve recall, then merge them back after retrieval." size={12} /></span>
              <GlassToggle checked={enableLateChunk} onChange={setEnableLateChunk} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">High-recall chunking <InfoTooltip text="Advanced sentence-level packing with Docling features for maximum recall. Both modes use token-based sizing." size={12} /></span>
              <GlassToggle checked={enableDoclingChunk} onChange={setEnableDoclingChunk} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label className="flex items-center gap-1 text-xs mb-1 text-gray-500">Chunk size <InfoTooltip text="Maximum token length for each chunk. Both legacy and high-recall modes now use token-based sizing." size={12} /></label>
              <GlassInput type="number" value={chunkSize} onChange={(e) => setChunkSize(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="flex items-center gap-1 text-xs mb-1 text-gray-500">Chunk overlap <InfoTooltip text="Tokens reused between adjacent chunks to preserve context." size={12} /></label>
              <GlassInput type="number" value={chunkOverlap} onChange={(e) => setChunkOverlap(parseInt(e.target.value))} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label className="flex items-center gap-1 text-xs mb-1 text-gray-500">Embedding model <InfoTooltip text="Model used to generate dense vectors stored in the Knowledge Base." size={12} /></label>
              <ModelSelect value={embeddingModel} onChange={setEmbeddingModel} type="embedding" placeholder="Select embedding model" />
            </div>
            <div>
              <label className="flex items-center gap-1 text-xs mb-1 text-gray-500">Overview LLM <InfoTooltip text="LLM that writes the short overview paragraph per document." size={12} /></label>
              <ModelSelect value={overviewModel} onChange={setOverviewModel} type="generation" placeholder="Select overview LLM" />
            </div>
          </div>
        </div>

        <AccordionGroup title={<><span>Contextual Retrieval</span> <InfoTooltip text="Adds neighbour chunks into each original chunk then enriches with LLM – improves semantic continuity but increases index latency." /></>}>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">Enable</span>
            <GlassToggle checked={enableEnrich} onChange={setEnableEnrich} />
          </div>
          <div className="grid grid-cols-2 gap-4 mt-3">
            <div>
              <label className="flex items-center gap-1 text-xs mb-1 text-gray-500">Context window <InfoTooltip text="Number of neighbour chunks included when enriching context." size={12} /></label>
              <GlassInput type="number" value={windowSize} onChange={(e)=>setWindowSize(parseInt(e.target.value))} />
            </div>
            <div>
              <label className="block text-xs mb-1 text-gray-500">Retrieval LLM</label>
              <ModelSelect value={enrichModel} onChange={setEnrichModel} type="generation" placeholder="Select retrieval LLM" />
            </div>
          </div>
        </AccordionGroup>
      </div>

      <AccordionGroup title={<><span>Batch Size</span> <InfoTooltip text="Control the number of chunks processed per batch. Larger values speed up index but require more memory." /></>}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-1 text-xs mb-1 text-gray-500">Embedding batch size <InfoTooltip text="Chunks processed per batch when producing embeddings." size={12} /></label>
            <GlassInput type="number" value={batchSizeEmbed} onChange={(e) => setBatchSizeEmbed(parseInt(e.target.value))} />
          </div>
          <div>
            <label className="flex items-center gap-1 text-xs mb-1  text-gray-500">Context retrieval batch size <InfoTooltip text="Chunks sent per request during contextual enrichment." size={12} /></label>
            <GlassInput type="number" value={batchSizeEnrich} onChange={(e) => setBatchSizeEnrich(parseInt(e.target.value))} />
          </div>
        </div>
      </AccordionGroup>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 text-sm text-gray-700">
          Cancel
        </button>
        <button
          disabled={loading || !files || !indexName.trim()}
          onClick={handleSubmit}
          className="px-4 py-2 bg-green-600 rounded disabled:opacity-40 text-sm text-white"
        >
          {loading ? 'Saving' : 'Save'}
        </button>
      </div>
    </div>
  );
}
