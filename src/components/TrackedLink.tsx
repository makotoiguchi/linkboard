'use client';

import { ExternalLink } from 'lucide-react';
import { registerLinkClick } from '@/app/admin/actions';

interface TrackedLinkProps {
  id: number;
  title: string;
  url: string;
  isDark: boolean;
}

export function TrackedLink({ id, title, url, isDark }: TrackedLinkProps) {
  function handleClick() {
    void registerLinkClick(id);
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={`group w-full py-4 px-5 rounded-xl font-medium flex items-center justify-between transition-all duration-200 border ${
        isDark
          ? 'bg-zinc-900/90 border-zinc-800 hover:bg-zinc-800 hover:scale-[1.01]'
          : 'bg-white border-zinc-200 shadow-sm hover:border-zinc-300 hover:scale-[1.01]'
      }`}
    >
      <span>{title}</span>
      <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
    </a>
  );
}