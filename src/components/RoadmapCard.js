'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function RoadmapCard({ roadmap, onTagClick, isDark = true }) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const authorName = roadmap.authorNickname || 'Anonymous';
  const authorInitial = authorName.charAt(0).toUpperCase();
  const tags = Array.isArray(roadmap.tags) ? roadmap.tags.filter(Boolean) : [];
  const hasHours =
    typeof roadmap.hoursPerWeek === 'number' && roadmap.hoursPerWeek > 0;

  const tagClass = isDark
    ? 'border-purple-400/25 bg-[#120d4d]/70 text-purple-200 hover:border-purple-300/60 hover:bg-purple-500/30'
    : 'border-white/70 bg-white/50 text-purple-950 hover:bg-white/75';

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border p-5 backdrop-blur-xl transition-all duration-200 ${
        isDark
          ? 'border-[#a855f7]/35 bg-[#221466]/70 text-white shadow-[0_8px_30px_rgba(11,10,59,0.45)] hover:border-[#c084fc]/60 hover:bg-[#2a187a]/80'
          : 'border-white/60 bg-white/40 text-purple-950 shadow-[0_8px_30px_rgba(107,33,168,0.12)] hover:border-white/80 hover:bg-white/55'
      }`}
    >
      <div>
        <h2 className="text-lg font-bold leading-snug tracking-tight line-clamp-2">
          {roadmap.title}
        </h2>

        <div className="mt-2.5 flex items-center gap-2.5">
          {roadmap.authorAvatarUrl && !avatarFailed ? (
            // eslint-disable-next-line @next/next/no-img-element -- external avatar hosts are not known at build time
            <img
              src={roadmap.authorAvatarUrl}
              alt={authorName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className={`h-6 w-6 rounded-full border object-cover ${
                isDark ? 'border-purple-300/40' : 'border-white/80'
              }`}
            />
          ) : (
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold ${
                isDark
                  ? 'border-purple-300/40 bg-purple-500/30 text-purple-100'
                  : 'border-white/80 bg-purple-500/20 text-purple-950'
              }`}
            >
              {authorInitial}
            </span>
          )}
          <span
            className={`truncate text-xs ${
              isDark ? 'text-purple-200/80' : 'text-purple-950/75 font-medium'
            }`}
          >
            {authorName}
          </span>
        </div>

        {roadmap.publicDescription && (
          <p
            className={`mt-3 text-sm leading-relaxed line-clamp-3 ${
              isDark ? 'text-purple-100/75' : 'text-purple-950/85'
            }`}
          >
            {roadmap.publicDescription}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {roadmap.knowledgeLevel && (
            <span
              className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                isDark
                  ? 'border-purple-300/35 bg-purple-500/20 text-purple-100'
                  : 'border-white/70 bg-white/55 text-purple-950'
              }`}
            >
              {roadmap.knowledgeLevel}
            </span>
          )}
          {hasHours && (
            <span
              className={`rounded-lg border px-3 py-1 text-xs font-medium ${
                isDark
                  ? 'border-white/15 bg-white/5 text-purple-200/90'
                  : 'border-white/60 bg-white/35 text-purple-950/90'
              }`}
            >
              {roadmap.hoursPerWeek} h/week
            </span>
          )}
        </div>

        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.slice(0, 5).map((tag) =>
              onTagClick ? (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${tagClass}`}
                >
                  #{tag}
                </button>
              ) : (
                <span
                  key={tag}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tagClass}`}
                >
                  #{tag}
                </span>
              )
            )}
          </div>
        )}
      </div>

      <div
        className={`mt-5 border-t pt-4 ${
          isDark ? 'border-white/10' : 'border-purple-900/15'
        }`}
      >
        <div
          className={`mb-3 flex items-center justify-between text-xs ${
            isDark ? 'text-purple-200/70' : 'text-purple-950/75 font-medium'
          }`}
        >
          <span>{roadmap.nodesCount ?? 0} nodes</span>
          <span>{roadmap.clonesCount ?? 0} clones</span>
        </div>

        <Link
          href={`/tree/${encodeURIComponent(roadmap.id)}`}
          className={`block w-full rounded-full py-2 text-center text-sm font-bold shadow-md transition-all hover:brightness-105 active:scale-[0.99] ${
            isDark
              ? 'bg-gradient-to-r from-[#dfd3ff] to-[#c4b5fd] text-[#1e104a]'
              : 'bg-gradient-to-r from-[#6a35c4] to-[#a25be0] text-white'
          }`}
        >
          View
        </Link>
      </div>
    </article>
  );
}