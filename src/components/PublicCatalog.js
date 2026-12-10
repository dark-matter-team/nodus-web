'use client';

import { useTheme } from '@/lib/useTheme';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { fetchPublicRoadmaps } from '@/lib/publicRoadmapsApi';
import RoadmapCard from './RoadmapCard';
import StarfieldCanvas from './StarfieldCanvas';

const PAGE_SIZE = 12;
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function PublicCatalog() {
  const [isDark, toggleTheme] = useTheme();
  const [searchInput, setSearchInput] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [debouncedTag, setDebouncedTag] = useState('');
  const [level, setLevel] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  const [roadmaps, setRoadmaps] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadedKey, setLoadedKey] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const loadMoreControllerRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTag(tagInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [tagInput]);

  const queryKey = JSON.stringify({
    search: debouncedSearch,
    tag: debouncedTag,
    level,
    retryTick,
  });

  const isLoading = loadedKey !== queryKey;

  useEffect(() => {
    loadMoreControllerRef.current?.abort();
    const controller = new AbortController();

    async function loadFirstPage() {
      try {
        const items = await fetchPublicRoadmaps({
          search: debouncedSearch,
          tag: debouncedTag,
          level,
          page: 1,
          pageSize: PAGE_SIZE,
          signal: controller.signal,
        });

        setRoadmaps(items);
        setPage(1);
        setHasMore(items.length === PAGE_SIZE);
        setError(null);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setRoadmaps([]);
          setHasMore(false);
          setError(err.message || 'Could not reach the server.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingMore(false);
          setLoadedKey(queryKey);
        }
      }
    }

    loadFirstPage();
    return () => controller.abort();
  }, [debouncedSearch, debouncedTag, level, queryKey]);

  async function handleShowMore() {
    if (loadingMore || isLoading || !hasMore) return;

    const nextPage = page + 1;
    const controller = new AbortController();
    loadMoreControllerRef.current = controller;
    setLoadingMore(true);

    try {
      const items = await fetchPublicRoadmaps({
        search: debouncedSearch,
        tag: debouncedTag,
        level,
        page: nextPage,
        pageSize: PAGE_SIZE,
        signal: controller.signal,
      });

      setRoadmaps((prev) => {
        const existingIds = new Set(prev.map((r) => r.id));
        return [...prev, ...items.filter((r) => !existingIds.has(r.id))];
      });
      setPage(nextPage);
      setHasMore(items.length === PAGE_SIZE);
      setError(null);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to load more trees.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingMore(false);
      }
    }
  }

  function handleResetFilters() {
    setSearchInput('');
    setTagInput('');
    setDebouncedSearch('');
    setDebouncedTag('');
    setLevel('');
  }

  function handleTagClick(clickedTag) {
    setTagInput(clickedTag);
    setDebouncedTag(clickedTag);
  }

  const hasActiveFilters = Boolean(searchInput.trim() || tagInput.trim() || level);

  const surfaceClass = isDark
    ? 'border-[#a855f7]/30 bg-[#120d4d]/75 text-white'
    : 'border-white/60 bg-white/40 text-purple-950';

  const inputClass = isDark
    ? 'border-purple-400/30 bg-[#0b0a3b]/80 text-white placeholder:text-purple-200/45 focus:border-purple-300'
    : 'border-white/70 bg-white/60 text-purple-950 placeholder:text-purple-900/50 focus:border-purple-500';

  const optionClass = isDark
    ? 'bg-[#0b0a3b] text-white'
    : 'bg-white text-purple-950';

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden font-sans transition-colors duration-700 ${
        isDark ? 'text-white' : 'text-purple-950'
      }`}
    >
      {/* Мінімалістичний градієнтний фон + зоряне небо як на лендінгу та в переглядачі */}
      <div
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{
          background: isDark
            ? 'radial-gradient(60% 55% at 72% 45%, rgba(122, 52, 214, 0.55), transparent 70%), radial-gradient(50% 40% at 15% 0%, rgba(30, 24, 130, 0.8), transparent 70%), linear-gradient(180deg, #120d4d 0%, #25105f 48%, #0d0a3d 100%)'
            : 'radial-gradient(circle at 50% 50%, #f08cf0 0%, #d278ff 100%)',
        }}
      />
      <div className="pointer-events-none fixed inset-0">
        <StarfieldCanvas isDark={isDark} density={0.00012} maxRadius={1.4} />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 py-10 sm:px-8">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className={`text-xl font-bold tracking-[0.18em] transition-opacity hover:opacity-85 ${
              isDark ? 'text-[#e9d5ff]' : 'text-purple-950'
            }`}
          >
            NodiSpace
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors ${
                isDark
                  ? 'border-purple-400/35 bg-white/5 text-purple-100 hover:bg-white/10'
                  : 'border-white/70 bg-white/45 text-purple-950 hover:bg-white/65'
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

            <Link
              href="/"
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
                isDark
                  ? 'border-purple-400/35 bg-white/5 text-purple-100 hover:bg-white/10'
                  : 'border-white/70 bg-white/45 text-purple-950 hover:bg-white/65'
              }`}
            >
              Download App
            </Link>
          </div>
        </header>

        <section className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Community &amp; Roadmaps
          </h1>
          <p
            className={`mt-2 max-w-2xl text-sm sm:text-base ${
              isDark ? 'text-purple-200/75' : 'text-purple-950/80 font-medium'
            }`}
          >
            Explore public skill trees created by the NodiSpace community.
          </p>
        </section>

        <section
          className={`mb-8 grid grid-cols-1 gap-3 rounded-2xl border p-4 backdrop-blur-xl md:grid-cols-12 ${surfaceClass}`}
        >
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search roadmaps..."
            aria-label="Search roadmaps"
            className={`rounded-xl border px-4 py-2.5 text-sm focus:outline-none md:col-span-5 ${inputClass}`}
          />

          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Filter by tag..."
            aria-label="Filter by tag"
            className={`rounded-xl border px-4 py-2.5 text-sm focus:outline-none md:col-span-3 ${inputClass}`}
          />

          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            aria-label="Filter by level"
            className={`rounded-xl border px-4 py-2.5 text-sm focus:outline-none md:col-span-2 ${inputClass}`}
          >
            <option value="" className={optionClass}>
              All levels
            </option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl} className={optionClass}>
                {lvl}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 md:col-span-2 ${
              isDark
                ? 'border-purple-400/30 bg-white/5 text-purple-100 hover:bg-white/10'
                : 'border-white/70 bg-white/50 text-purple-950 hover:bg-white/70'
            }`}
          >
            Reset
          </button>
        </section>

        {isLoading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className={`h-64 animate-pulse rounded-2xl border ${
                  isDark
                    ? 'border-[#a855f7]/20 bg-[#1c1157]/60'
                    : 'border-white/50 bg-white/35'
                }`}
              />
            ))}
          </div>
        )}

        {!isLoading && error && roadmaps.length === 0 && (
          <div
            className={`rounded-2xl border p-8 text-center backdrop-blur-xl ${
              isDark
                ? 'border-red-400/40 bg-[#120d4d]/80 text-white'
                : 'border-red-500/40 bg-white/50 text-purple-950'
            }`}
          >
            <h2 className="text-lg font-bold">Could not load public trees</h2>
            <p className="mt-2 text-sm opacity-80">{error}</p>
            <button
              type="button"
              onClick={() => setRetryTick((t) => t + 1)}
              className={`mt-5 rounded-full border px-6 py-2 text-sm font-semibold transition-colors ${
                isDark
                  ? 'border-purple-300/40 bg-purple-500/30 text-white hover:bg-purple-500/45'
                  : 'border-purple-600/30 bg-purple-600 text-white hover:bg-purple-700'
              }`}
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !error && roadmaps.length === 0 && (
          <div
            className={`rounded-2xl border p-12 text-center backdrop-blur-xl ${surfaceClass}`}
          >
            <h2 className="text-lg font-bold">No public trees found</h2>
            <p className="mt-2 text-sm opacity-75">
              {hasActiveFilters
                ? 'Try adjusting or clearing your search and filter criteria.'
                : 'Published community roadmaps will appear here soon.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className={`mt-5 rounded-full border px-6 py-2 text-sm font-semibold transition-colors ${
                  isDark
                    ? 'border-purple-300/40 bg-purple-500/25 text-white hover:bg-purple-500/40'
                    : 'border-purple-600/30 bg-purple-600 text-white hover:bg-purple-700'
                }`}
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {!isLoading && roadmaps.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {roadmaps.map((roadmap) => (
                <RoadmapCard
                  key={roadmap.id}
                  roadmap={roadmap}
                  onTagClick={handleTagClick}
                  isDark={isDark}
                />
              ))}
            </div>

            {error && (
              <p className="mt-6 text-center text-sm text-red-500">{error}</p>
            )}

            {hasMore && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={handleShowMore}
                  disabled={loadingMore}
                  className={`rounded-full border px-8 py-2.5 text-sm font-bold transition-all disabled:cursor-wait disabled:opacity-60 ${
                    isDark
                      ? 'border-purple-300/45 bg-purple-500/25 text-white hover:bg-purple-500/40'
                      : 'border-white/70 bg-purple-600 text-white hover:bg-purple-700'
                  }`}
                >
                  {loadingMore ? 'Loading...' : 'Show more'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}