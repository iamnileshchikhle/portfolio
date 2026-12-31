import React from 'react';
import { Mail } from 'lucide-react';
import { OPEN_TO_WORK, PROFILE } from '../data/portfolioData';

export function OpenToWork() {
  const mailto = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Job opportunity for Nilesh Chikhle')}`;

  return (
    <section
      id="open-to-work"
      aria-labelledby="open-to-work-heading"
      className="grid grid-cols-1 gap-8 mb-16 lg:grid-cols-12 lg:gap-10"
    >
      <div className="space-y-4 lg:col-span-4">
        <h2
          id="open-to-work-heading"
          className="font-display text-3xl font-bold tracking-tight text-[#111111] dark:text-white text-balance"
        >
          Open to work in {OPEN_TO_WORK.year}
        </h2>
        <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
          Have a role that fits? Send me the job description and I’ll reply by email.
        </p>
        <a
          href={mailto}
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
        >
          <Mail className="h-4 w-4" />
          <span>Send a job description</span>
        </a>
      </div>
      <dl className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A] lg:col-span-8">
        {OPEN_TO_WORK.details.map(({ label, value }) => (
          <div key={label} className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-12 sm:gap-3">
            <dt className="text-sm font-semibold text-[#111111] dark:text-white sm:col-span-4">
              {label}
            </dt>
            <dd className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:col-span-8">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
