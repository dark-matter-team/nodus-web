'use client';
import { useTheme } from '@/lib/useTheme';
import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { ReactFlow, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import CustomStarNode from './CustomStarNode';
import StarfieldCanvas from './StarfieldCanvas';

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5033'
).replace(/\/+$/, '');

const nodeTypes = {
  customStar: CustomStarNode,
};

const proOptions = { hideAttribution: true };
const fitViewOptions = { padding: 0.25 };

function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

// Горизонтальна авто-розкладка дерева, якщо бекенд повернув усі координати (0, 0)
function calculateTreeLayout(apiNodes) {
  const nodeMap = new Map(apiNodes.map((n) => [n.id, n]));
  const childrenMap = new Map();
  const roots = [];

  for (const node of apiNodes) {
    if (node.parentNodeId && nodeMap.has(node.parentNodeId)) {
      if (!childrenMap.has(node.parentNodeId)) {
        childrenMap.set(node.parentNodeId, []);
      }
      childrenMap.get(node.parentNodeId).push(node);
    } else {
      roots.push(node);
    }
  }

  const levels = [];
  const visited = new Set();
  const queue = roots.map((node) => ({ node, depth: 0 }));

  while (queue.length > 0) {
    const { node, depth } = queue.shift();
    if (visited.has(node.id)) continue;
    visited.add(node.id);

    if (!levels[depth]) levels[depth] = [];
    levels[depth].push(node);

    const children = childrenMap.get(node.id) || [];
    for (const child of children) {
      queue.push({ node: child, depth: depth + 1 });
    }
  }

  for (const node of apiNodes) {
    if (!visited.has(node.id)) {
      const depth = levels.length;
      if (!levels[depth]) levels[depth] = [];
      levels[depth].push(node);
    }
  }

  const positions = new Map();
  const horizontalGap = 240;
  const verticalGap = 170;

  levels.forEach((levelNodes, depth) => {
    const totalHeight = (levelNodes.length - 1) * verticalGap;
    const startY = -totalHeight / 2;

    levelNodes.forEach((node, index) => {
      positions.set(node.id, {
        x: depth * horizontalGap,
        y: startY + index * verticalGap,
      });
    });
  });

  return positions;
}

export default function TreeViewer({ roadmapId }) {
  const [roadmap, setRoadmap] = useState(null);
  const [rawNodes, setRawNodes] = useState([]);
  const [rawEdges, setRawEdges] = useState([]);
  const [loadedId, setLoadedId] = useState(null);
  const [fetchError, setFetchError] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isDark, toggleTheme] = useTheme();

  const loading = Boolean(roadmapId) && loadedId !== roadmapId;
  const error = !roadmapId
    ? 'Не передано ID дерева в адресі сторінки.'
    : loadedId === roadmapId
      ? fetchError
      : null;

  useEffect(() => {
    if (!roadmapId) return;

    const controller = new AbortController();

    async function fetchRoadmap() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/public-roadmaps/${encodeURIComponent(roadmapId)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          let message = `Помилка завантаження (${response.status})`;
          try {
            const errBody = await response.json();
            if (errBody?.error) message = errBody.error;
          } catch {
            // Ігноруємо, якщо відповідь не JSON
          }
          throw new Error(message);
        }

        const data = await response.json();
        setRoadmap(data);

        const apiNodes = Array.isArray(data.nodes) ? data.nodes : [];
        const hasSavedPositions =
          apiNodes.length <= 1 ||
          apiNodes.some(
            (n) => (n.positionX ?? 0) !== 0 || (n.positionY ?? 0) !== 0
          );

        const autoPositions = hasSavedPositions
          ? null
          : calculateTreeLayout(apiNodes);

        const mappedNodes = apiNodes.map((node) => {
          const position = hasSavedPositions
            ? { x: node.positionX ?? 0, y: node.positionY ?? 0 }
            : autoPositions.get(node.id) || { x: 0, y: 0 };

          const sortedChecklist = Array.isArray(node.checklist)
            ? [...node.checklist].sort(
                (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
              )
            : [];

          const resources = Array.isArray(node.resources)
            ? node.resources.filter((res) => res && isSafeHttpUrl(res.url))
            : [];

          return {
            id: node.id,
            position,
            data: {
              id: node.id,
              label: node.title,
              title: node.title,
              description: node.description || '',
              category: node.category || 'Theory',
              estimatedMinutes: node.estimatedMinutes ?? 0,
              checklist: sortedChecklist,
              resources,
            },
          };
        });

        const nodeIds = new Set(apiNodes.map((n) => n.id));
        const mappedEdges = apiNodes
          .filter((node) => node.parentNodeId && nodeIds.has(node.parentNodeId))
          .map((node) => ({
            id: `e-${node.parentNodeId}-${node.id}`,
            source: node.parentNodeId,
            target: node.id,
            type: 'straight',
          }));

        setRawNodes(mappedNodes);
        setRawEdges(mappedEdges);
        setFetchError(null);
        setSelectedNode(null);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setFetchError(err.message || 'Не вдалося з’єднатися з сервером.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadedId(roadmapId);
        }
      }
    }

    fetchRoadmap();

    return () => controller.abort();
  }, [roadmapId]);

  const selectedNodeId = selectedNode?.id ?? null;

  const nodesWithTheme = useMemo(
    () =>
      rawNodes.map((node) => ({
        ...node,
        type: 'customStar',
        data: {
          ...node.data,
          isDark,
          isSelected: node.id === selectedNodeId,
        },
      })),
    [rawNodes, isDark, selectedNodeId]
  );

  const edgesWithTheme = useMemo(
    () =>
      rawEdges.map((edge) => ({
        ...edge,
        type: 'straight',
        style: {
          stroke: isDark ? '#c084fc' : '#ffffff',
          strokeWidth: 2,
          opacity: isDark ? 0.65 : 0.8,
        },
      })),
    [rawEdges, isDark]
  );

  const memoizedNodeTypes = useMemo(() => nodeTypes, []);

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden font-sans ${
        isDark ? 'dark' : ''
      }`}
    >
      {/* 1. Мінімалістичний градієнтний фон як на лендінгу */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: isDark
            ? 'radial-gradient(60% 55% at 72% 45%, rgba(122, 52, 214, 0.55), transparent 70%), radial-gradient(50% 40% at 15% 0%, rgba(30, 24, 130, 0.8), transparent 70%), linear-gradient(180deg, #120d4d 0%, #25105f 48%, #0d0a3d 100%)'
            : 'radial-gradient(circle at 50% 50%, #f08cf0 0%, #d278ff 100%)',
        }}
      />

      {/* 2. Легке зоряне небо як на лендінгу */}
      <StarfieldCanvas isDark={isDark} density={0.00012} maxRadius={1.4} />

      {/* Верхній лівий блок: окрема кнопка назад + компактна картка дерева */}
      <div className="pointer-events-none absolute top-5 left-5 z-20 flex flex-col items-start gap-3">
        <Link
          href="/catalog"
          className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold tracking-wider uppercase backdrop-blur-xl transition-all ${
            isDark
              ? 'border-purple-300/45 bg-[#1a1263]/85 text-white shadow-[0_4px_20px_rgba(168,85,247,0.28)] hover:border-purple-200/80 hover:bg-[#271b85]/95'
              : 'border-white/80 bg-white/65 text-purple-950 shadow-md hover:bg-white/90'
          }`}
        >
          <span aria-hidden="true">←</span>
          Back to Catalog
        </Link>

        {roadmap && (
          <div
            className={`pointer-events-auto max-w-xs rounded-xl border px-4 py-3 backdrop-blur-xl transition-colors ${
              isDark
                ? 'border-[#a855f7]/30 bg-[#120d4d]/75 text-white shadow-[0_8px_28px_rgba(8,5,40,0.45)]'
                : 'border-white/65 bg-white/45 text-purple-950 shadow-lg'
            }`}
          >
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              {roadmap.knowledgeLevel && (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                    isDark
                      ? 'border-purple-400/30 bg-purple-500/25 text-purple-100'
                      : 'border-white/70 bg-white/55 text-purple-950'
                  }`}
                >
                  {roadmap.knowledgeLevel}
                </span>
              )}
              {roadmap.authorNickname && (
                <span className="truncate text-[11px] opacity-75">
                  by {roadmap.authorNickname}
                </span>
              )}
            </div>
            <h1 className="text-base font-bold leading-snug">{roadmap.title}</h1>
            {roadmap.publicDescription && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed opacity-75">
                {roadmap.publicDescription}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Кнопка теми (зліва знизу, трохи більша) */}
      <button
        type="button"
        onClick={toggleTheme}
        className={`absolute bottom-6 left-6 z-20 flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold tracking-wider uppercase backdrop-blur-md transition-all ${
          isDark
            ? 'border-purple-400/35 bg-[#120d4d]/75 text-purple-100 hover:border-purple-300/60 hover:bg-[#1e156e]/85'
            : 'border-white/75 bg-white/55 text-purple-950 hover:bg-white/80'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          className="h-4 w-4"
          strokeWidth="2"
        >
          {isDark ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
            />
          )}
        </svg>
        {isDark ? 'Light Mode' : 'Dark Mode'}
      </button>

      {/* Стан завантаження */}
      {loading && (
        <div className="relative z-10 flex h-full w-full items-center justify-center">
          <div className="rounded-2xl border border-[#a855f7]/30 bg-[#120d4d]/80 px-6 py-4 text-sm font-medium text-white backdrop-blur-xl">
            Завантаження сузір&apos;я...
          </div>
        </div>
      )}

      {/* Стан помилки */}
      {!loading && error && (
        <div className="relative z-10 flex h-full w-full items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl border border-red-400/40 bg-[#120d4d]/85 p-6 text-center text-white backdrop-blur-xl">
            <h2 className="mb-2 text-lg font-bold">Не вдалося відкрити дерево</h2>
            <p className="text-sm opacity-80">{error}</p>
            <Link
              href="/catalog"
              className="mt-5 inline-block rounded-full border border-purple-300/40 bg-purple-500/25 px-5 py-2 text-xs font-semibold tracking-wider uppercase text-white transition-colors hover:bg-purple-500/40"
            >
              ← Back to Catalog
            </Link>
          </div>
        </div>
      )}

      {/* Дерево вузлів */}
      {!loading && !error && (
        <ReactFlow
          key={roadmap?.id || roadmapId}
          style={{ background: 'transparent' }}
          nodes={nodesWithTheme}
          edges={edgesWithTheme}
          nodeTypes={memoizedNodeTypes}
          onNodeClick={(_e, node) =>
          setSelectedNode((prev) => (prev?.id === node.id ? null : node.data))
          }
          onPaneClick={() => setSelectedNode(null)}
          nodesDraggable={false}
          nodesConnectable={false}
          zoomOnDoubleClick={false}
          fitView
          fitViewOptions={fitViewOptions}
          proOptions={proOptions}
          colorMode={isDark ? 'dark' : 'light'}
          className="focus:outline-none"
        >
          <Controls
            position="bottom-right"
            showInteractive={false}
            style={
              isDark
                ? {
                    '--xy-controls-button-background-color': '#151042',
                    '--xy-controls-button-background-color-hover': '#251b73',
                    '--xy-controls-button-color': '#f3e8ff',
                    '--xy-controls-button-color-hover': '#ffffff',
                    '--xy-controls-button-border-color':
                      'rgba(168, 85, 247, 0.3)',
                  }
                : {
                    '--xy-controls-button-background-color':
                      'rgba(255, 255, 255, 0.85)',
                    '--xy-controls-button-background-color-hover': '#ffffff',
                    '--xy-controls-button-color': '#3b0764',
                    '--xy-controls-button-color-hover': '#1e0538',
                    '--xy-controls-button-border-color':
                      'rgba(88, 28, 135, 0.18)',
                  }
            }
            className={`overflow-hidden rounded-xl border shadow-lg ${
              isDark
                ? 'border-[#a855f7]/35'
                : 'border-purple-900/20 backdrop-blur-md'
            }`}
          />
        </ReactFlow>
      )}

      {/* Бокова шторка */}
      {selectedNode && (
        <div
          className={`absolute top-5 right-5 bottom-5 z-20 flex w-[400px] max-w-[calc(100vw-2.5rem)] flex-col rounded-2xl border p-7 shadow-2xl backdrop-blur-xl transition-all duration-300 ${
            isDark
              ? 'border-[#a855f7]/30 bg-[#120d4d]/88 text-white shadow-[0_0_50px_rgba(168,85,247,0.18)]'
              : 'border-white/65 bg-white/45 text-purple-950 shadow-[0_0_50px_rgba(255,255,255,0.4)]'
          }`}
        >
          <div className="mb-6 flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`inline-block rounded-full px-3 py-1 text-[10px] font-bold tracking-widest uppercase text-white shadow-md ${
                  isDark
                    ? 'bg-gradient-to-r from-[#6a35c4] to-[#a25be0] shadow-[0_0_15px_rgba(140,80,255,0.4)]'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500'
                }`}
              >
                {selectedNode.category}
              </span>
              {selectedNode.estimatedMinutes > 0 && (
                <span className="text-xs font-medium opacity-75">
                  ~{selectedNode.estimatedMinutes} хв
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              aria-label="Close panel"
              className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors ${
                isDark
                  ? 'bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white'
                  : 'bg-white/55 text-purple-900 hover:bg-white/80'
              }`}
            >
              ✕
            </button>
          </div>

          <h2 className="mb-2.5 text-xl font-extrabold leading-tight tracking-tight">
            {selectedNode.title}
          </h2>
          <p
            className={`mb-6 text-sm leading-relaxed ${
              isDark ? 'opacity-80' : 'font-medium opacity-90'
            }`}
          >
            {selectedNode.description}
          </p>

          <div className="flex-1 space-y-6 overflow-y-auto pr-1">
            {/* Чек-ліст (read-only, без відображення прогресу автора) */}
            <div>
              <h3
                className={`mb-3 text-xs font-bold tracking-widest uppercase ${
                  isDark ? 'opacity-55' : 'text-purple-900/65'
                }`}
              >
                Node Checklist
              </h3>
              {selectedNode.checklist?.length > 0 ? (
                <ul className="space-y-2.5">
                  {selectedNode.checklist.map((item, index) => {
                    const title = typeof item === 'string' ? item : item.title;
                    return (
                      <li
                        key={item.id ?? index}
                        className={`flex items-start rounded-xl border p-3 transition-colors ${
                          isDark
                            ? 'border-white/10 bg-white/5 hover:bg-white/10'
                            : 'border-white/65 bg-white/55 hover:bg-white/75'
                        }`}
                      >
                        <span
                          className={`mt-0.5 mr-3 text-xs ${
                            isDark ? 'text-purple-300' : 'text-purple-700'
                          }`}
                        >
                          ✦
                        </span>
                        <span className="text-sm font-medium leading-snug">
                          {title}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm opacity-60">Чек-ліст порожній.</p>
              )}
            </div>

            {/* Навчальні ресурси */}
            {selectedNode.resources?.length > 0 && (
              <div>
                <h3
                  className={`mb-3 text-xs font-bold tracking-widest uppercase ${
                    isDark ? 'opacity-55' : 'text-purple-900/65'
                  }`}
                >
                  Resources
                </h3>
                <ul className="space-y-2.5">
                  {selectedNode.resources.map((res, index) => (
                    <li key={res.url ?? index}>
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group flex flex-col gap-1.5 rounded-xl border p-3 transition-all ${
                          isDark
                            ? 'border-purple-400/20 bg-white/5 hover:border-purple-300/50 hover:bg-purple-500/15'
                            : 'border-white/65 bg-white/55 hover:border-purple-500/45 hover:bg-white/80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold leading-snug group-hover:underline">
                            {res.title || res.url}
                          </span>
                          <span className="shrink-0 text-xs opacity-65 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            ↗
                          </span>
                        </div>
                        {(res.type || res.isFree) && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {res.type && (
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                  isDark
                                    ? 'bg-purple-500/25 text-purple-200'
                                    : 'bg-purple-600/15 text-purple-900'
                                }`}
                              >
                                {res.type}
                              </span>
                            )}
                            {res.isFree && (
                              <span
                                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                  isDark
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-emerald-600/15 text-emerald-800'
                                }`}
                              >
                                Free
                              </span>
                            )}
                          </div>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}