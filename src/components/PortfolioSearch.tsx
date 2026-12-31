import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import {
  CREDENTIALS,
  EXPERIENCES,
  FEATURED_PROJECTS,
  OPEN_TO_WORK,
  PROFILE,
  SKILL_GROUPS,
  type FeaturedProject,
} from '../data/portfolioData';
import { shakeLedge } from '../utils/snowLedges';
import { SnowLedge } from './SnowLedge';

interface SearchEntry {
  id: string;
  kind: 'Project' | 'Experience' | 'Skills' | 'Credential' | 'Availability';
  title: string;
  detail: string;
  haystack: string;
  /** Element to scroll to. Projects open their case study instead. */
  targetId?: string;
  project?: FeaturedProject;
}

const SUGGESTIONS = ['PHP', 'React.js', 'OAuth', 'Reporting', 'Mentoring', 'RAG'];
const MAX_RESULTS = 7;

const ENTRIES: SearchEntry[] = [
  {
    id: 'availability',
    kind: 'Availability',
    title: `Open to work in ${OPEN_TO_WORK.year}`,
    detail: OPEN_TO_WORK.details.map(({ value }) => value).join(' · '),
    haystack: `availability notice period relocation ${OPEN_TO_WORK.details
      .map(({ label, value }) => `${label} ${value}`)
      .join(' ')}`,
    targetId: 'open-to-work',
  },
  ...FEATURED_PROJECTS.map((project) => ({
    id: `project-${project.id}`,
    kind: 'Project' as const,
    title: project.title,
    detail: project.tagline,
    haystack: [
      project.title,
      project.tagline,
      project.category,
      project.description,
      ...project.stack,
      ...project.architectureHighlights,
    ].join(' '),
    project,
  })),
  ...EXPERIENCES.map((experience) => ({
    id: experience.id,
    kind: 'Experience' as const,
    title: `${experience.role}, ${experience.company}`,
    detail: experience.summary,
    haystack: `${experience.role} ${experience.company} ${experience.summary} ${experience.stack.join(' ')}`,
    targetId: `experience-${experience.id}`,
  })),
  ...EXPERIENCES.flatMap((experience) =>
    experience.highlights.map((highlight, index) => ({
      id: `${experience.id}-${index}`,
      kind: 'Experience' as const,
      title: highlight,
      detail: `${experience.role}, ${experience.company}`,
      haystack: `${highlight} ${experience.role} ${experience.company}`,
      targetId: `experience-${experience.id}-${index}`,
    }))
  ),
  ...SKILL_GROUPS.map((group, index) => ({
    id: `skill-${index}`,
    kind: 'Skills' as const,
    title: group.category,
    detail: group.items.join(' · '),
    haystack: `${group.category} ${group.items.join(' ')}`,
    targetId: `skill-group-${index}`,
  })),
  ...CREDENTIALS.map((credential) => ({
    id: `credential-${credential.id}`,
    kind: 'Credential' as const,
    title: credential.title,
    detail: credential.issuer,
    haystack: `${credential.title} ${credential.issuer} ${credential.kind} ${credential.details}`,
    targetId: `credential-${credential.id}`,
  })),
];

const search = (query: string): SearchEntry[] => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  // Match from the start of a word, so "rag" does not find "leverage".
  const patterns = words.map(
    (word) => new RegExp(`(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i')
  );
  return ENTRIES.filter((entry) => patterns.every((pattern) => pattern.test(entry.haystack)))
    .map((entry) => ({
      entry,
      score: patterns.filter((pattern) => pattern.test(entry.title)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map(({ entry }) => entry);
};

const revealTarget = (targetId: string) => {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.scrollIntoView({ block: 'center' });
  target.classList.add('search-hit');
  window.setTimeout(() => target.classList.remove('search-hit'), 2400);
};

interface PortfolioSearchProps {
  onOpenProject: (project: FeaturedProject) => void;
}

export function PortfolioSearch({ onOpenProject }: PortfolioSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => search(query), [query]);
  const expanded = open && query.trim().length > 0;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof HTMLElement &&
        event.target.closest('input, textarea, select, [contenteditable="true"]');
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const updateQuery = (value: string) => {
    setQuery(value);
    setActive(0);
    setOpen(true);
    shakeLedge('search');
  };

  const choose = (entry: SearchEntry) => {
    setOpen(false);
    inputRef.current?.blur();
    if (entry.project) onOpenProject(entry.project);
    else if (entry.targetId) revealTarget(entry.targetId);
  };

  const onInputKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (results.length === 0) return;
      event.preventDefault();
      setOpen(true);
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((index) => (index + step + results.length) % results.length);
    } else if (event.key === 'Enter' && expanded && results[active]) {
      event.preventDefault();
      choose(results[active]);
    }
  };

  return (
    <div ref={rootRef} className="relative z-20 max-w-2xl pt-3">
      <div className="relative">
        <SnowLedge name="search" />
        <div className="flex items-center gap-3 rounded-xl border border-[#D4D4D8] dark:border-[#3F3F46] bg-white dark:bg-[#111318] px-4 focus-within:ring-2 focus-within:ring-[#2563EB]">
          <Search className="h-4 w-4 shrink-0 text-[#71717A] dark:text-[#A1A1AA]" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search projects, experience and skills"
            aria-expanded={expanded}
            aria-controls="portfolio-search-results"
            aria-autocomplete="list"
            aria-activedescendant={
              expanded && results[active] ? `search-option-${results[active].id}` : undefined
            }
            autoComplete="off"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={onInputKeyDown}
            placeholder="Search a skill from your job description"
            className="w-full min-w-0 bg-transparent py-3.5 text-base text-[#111111] dark:text-white placeholder:text-[#71717A] dark:placeholder:text-[#A1A1AA] focus:outline-none"
          />
          <kbd className="hidden sm:block shrink-0 rounded border border-[#E4E4E7] dark:border-[#3F3F46] px-1.5 font-mono text-xs text-[#71717A] dark:text-[#A1A1AA]">
            /
          </kbd>
        </div>

        {expanded && (
          <div className="absolute inset-x-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#111318] p-1.5 shadow-xl">
            <ul id="portfolio-search-results" role="listbox" aria-label="Search results">
              {results.map((entry, index) => (
                <li
                  key={entry.id}
                  id={`search-option-${entry.id}`}
                  role="option"
                  aria-selected={index === active}
                  onPointerMove={() => setActive(index)}
                  onClick={() => choose(entry)}
                  className={`flex cursor-pointer items-baseline gap-4 rounded-lg px-3 py-2.5 ${
                    index === active ? 'bg-[#F4F4F5] dark:bg-[#1F2229]' : ''
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#111111] dark:text-white line-clamp-2">
                      {entry.title}
                    </span>
                    <span className="block truncate text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      {entry.detail}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    {entry.kind}
                  </span>
                </li>
              ))}
            </ul>
            {results.length === 0 && (
              <p role="status" className="px-3 py-2.5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                Nothing here mentions “{query.trim()}”.{' '}
                <a
                  href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(`Question about ${query.trim()}`)}`}
                  className="font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  Ask Nilesh directly
                </a>
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
        <span>Try</span>
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              updateQuery(suggestion);
              inputRef.current?.focus();
            }}
            className="py-1 underline decoration-[#A1A1AA] underline-offset-4 hover:text-[#111111] dark:hover:text-white cursor-pointer"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
