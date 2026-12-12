'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchPublicRoadmaps } from '@/lib/publicRoadmapsApi';
import RoadmapCard from './RoadmapCard';

export default function PopularRoadmaps() {
  const [roadmaps, setRoadmaps] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPopular() {
      try {
        const items = await fetchPublicRoadmaps({
          page: 1,
          pageSize: 6,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setRoadmaps(items.slice(0, 6));
        }
      } catch {
        // Якщо API не відповідає, секція залишається прихованою (вимога KNU-112)
      }
    }

    loadPopular();
    return () => controller.abort();
  }, []);

  if (roadmaps.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="popular-roadmaps-heading"
      className="relative z-[2] mx-auto max-w-[1500px] px-6 pt-6 pb-24 sm:px-12 lg:px-16"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-purple-300/15 pt-12">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] uppercase text-purple-300/80">
            Community Showcase
          </p>
          <h2
            id="popular-roadmaps-heading"
            className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
          >
            Popular Public Roadmaps
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-purple-200/75 sm:text-base">
            Most cloned skill trees created by the NodiSpace community.
          </p>
        </div>

        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 rounded-full border border-purple-300/45 bg-purple-500/20 px-6 py-2.5 text-sm font-bold tracking-wide text-purple-50 backdrop-blur-md transition-all hover:border-purple-200/80 hover:bg-purple-500/35 hover:shadow-[0_0_20px_rgba(168,85,247,0.35)]"
        >
          All trees
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {roadmaps.map((roadmap) => (
          <RoadmapCard key={roadmap.id} roadmap={roadmap} isDark />
        ))}
      </div>
    </section>
  );
}