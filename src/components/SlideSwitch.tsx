import React from 'react';

interface SlideSwitchProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  icon: React.ReactNode;
}

export function SlideSwitch({ checked, onChange, label, icon }: SlideSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={`${label}: ${checked ? 'on' : 'off'}`}
      onClick={onChange}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
        checked ? 'bg-[#2563EB]' : 'bg-[#A1A1AA] dark:bg-[#52525B]'
      }`}
    >
      <span
        className={`flex h-5.5 w-5.5 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? 'translate-x-[23px] text-[#2563EB]' : 'translate-x-[3px] text-[#52525B]'
        }`}
      >
        {icon}
      </span>
    </button>
  );
}
