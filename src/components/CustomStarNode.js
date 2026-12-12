import { Handle, Position } from '@xyflow/react';
import { memo } from 'react';

function CustomStarNode({ data }) {
  const { isDark, label, isSelected } = data;

  const starClass = isDark
    ? isSelected
      ? 'text-[#f5d0fe] fill-[#d946ef]/55 drop-shadow-[0_0_20px_rgba(232,121,249,0.95)] scale-115'
      : 'text-[#d8b4fe] fill-[#a855f7]/35 drop-shadow-[0_0_12px_rgba(168,85,247,0.8)] group-hover:text-[#f5d0fe] group-hover:drop-shadow-[0_0_16px_rgba(217,70,239,0.9)]'
    : isSelected
      ? 'text-white fill-[#9333ea]/55 drop-shadow-[0_0_18px_rgba(147,51,234,0.9)] scale-115'
      : 'text-white fill-white/45 drop-shadow-[0_0_12px_rgba(255,255,255,0.85)] group-hover:fill-white/70';

  const labelClass = isDark
    ? isSelected
      ? 'bg-[#2a1568]/90 text-white border-[#e879f9]/70 shadow-[0_0_14px_rgba(217,70,239,0.35)]'
      : 'bg-[#120d4d]/75 text-purple-50 border-purple-300/20 group-hover:border-purple-300/50'
    : isSelected
      ? 'bg-white/85 text-purple-950 border-purple-500/70 shadow-lg'
      : 'bg-white/55 text-purple-950 border-white/70 group-hover:bg-white/75';

  return (
    <div className="group flex w-36 cursor-pointer flex-col items-center">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <Handle
          type="target"
          position={Position.Left}
          className="!pointer-events-none !h-2 !w-2 !border-0 !bg-transparent !opacity-0"
        />

        <svg
          viewBox="0 0 24 24"
          className={`h-14 w-14 transition-all duration-300 group-hover:scale-110 ${starClass}`}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>

        <Handle
          type="source"
          position={Position.Right}
          className="!pointer-events-none !h-2 !w-2 !border-0 !bg-transparent !opacity-0"
        />
      </div>

      <div
        className={`mt-2 max-w-[144px] rounded-lg border px-2.5 py-1 text-center text-[11px] font-semibold leading-snug shadow-md backdrop-blur-md transition-all ${labelClass}`}
      >
        {label}
      </div>
    </div>
  );
}

export default memo(CustomStarNode);