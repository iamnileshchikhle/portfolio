import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { DAILY_CHALLENGES } from '../data/dailyChallenges';
import { SnowLedge } from './SnowLedge';

const DAY_MS = 86_400_000;
/** How far back visitors can browse. Never far enough to meet a repeat. */
const DAYS_BACK = Math.min(6, DAILY_CHALLENGES.length - 1);

/** Whole days since 1970 for the visitor's own calendar date. */
const localDayNumber = (date: Date): number =>
  Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS);

export function DailyChallenge() {
  const [today] = useState(() => localDayNumber(new Date()));
  const [daysAgo, setDaysAgo] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});

  const day = today - daysAgo;
  const challenge = DAILY_CHALLENGES[day % DAILY_CHALLENGES.length];
  const choice = picked[day];
  const answered = choice !== undefined;
  const dateLabel = new Date(day * DAY_MS).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });

  const arrowClass =
    'flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] dark:border-[#27272A] text-[#111111] dark:text-white hover:bg-[#F4F4F5] dark:hover:bg-[#181A20] disabled:opacity-35 disabled:cursor-default cursor-pointer transition-colors';

  return (
    <section
      id="daily"
      aria-labelledby="daily-heading"
      className="relative rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#111318] p-6 md:p-8"
    >
      <SnowLedge />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="daily-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#111111] dark:text-white"
          >
            {daysAgo === 0 ? 'Today’s challenge' : 'Earlier challenge'}: {challenge.topic}
          </h2>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            {dateLabel}. A different one from my stack every day.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous day’s challenge"
            disabled={daysAgo >= DAYS_BACK}
            onClick={() => setDaysAgo((value) => value + 1)}
            className={arrowClass}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next day’s challenge"
            disabled={daysAgo === 0}
            onClick={() => setDaysAgo((value) => value - 1)}
            className={arrowClass}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className={`mt-6 grid grid-cols-1 gap-6 ${challenge.code ? 'lg:grid-cols-2' : ''}`}>
        {challenge.code && (
          <pre className="self-start overflow-x-auto rounded-xl bg-[#111318] dark:bg-[#0B0C0F] p-5 text-[13px] leading-relaxed text-[#E4E4E7]">
            <code>{challenge.code}</code>
          </pre>
        )}
        <div className="max-w-2xl">
          <p className="text-base font-medium text-[#111111] dark:text-white">{challenge.question}</p>
          <div className="mt-4 space-y-2">
            {challenge.options.map((option, index) => {
              const isAnswer = answered && index === challenge.answer;
              const isWrongPick = index === choice && index !== challenge.answer;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  onClick={() => setPicked((previous) => ({ ...previous, [day]: index }))}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                    isAnswer
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                      : isWrongPick
                        ? 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-200'
                        : 'border-[#E4E4E7] dark:border-[#27272A] text-[#27272A] dark:text-[#E4E4E7]'
                  } ${answered ? '' : 'cursor-pointer hover:border-[#2563EB] dark:hover:border-[#60A5FA]'}`}
                >
                  <span>{option}</span>
                  {isAnswer && <Check aria-label="Correct answer" className="h-4 w-4 shrink-0" />}
                  {isWrongPick && <X aria-label="Your answer" className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {answered && (
              <p className="mt-4 text-sm leading-relaxed text-[#52525B] dark:text-[#D4D4D8]">
                <span className="font-semibold text-[#111111] dark:text-white">
                  {choice === challenge.answer ? 'Correct. ' : 'Not quite. '}
                </span>
                {challenge.explanation}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
