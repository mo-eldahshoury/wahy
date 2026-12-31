import React from "react";

interface SurahHeaderFrameProps {
  surahName: string;
  className?: string;
}

export function SurahHeaderFrame({
  surahName,
  className = "",
}: SurahHeaderFrameProps) {
  return (
    <div
      className={`my-3 flex w-full items-center justify-center select-none ${className}`}
      aria-label={surahName}
    >
      <div className="relative flex w-full max-w-[680px] items-center justify-center rounded-2xl border border-[#C89D3C]/80 bg-[#5C1A2B]/85 px-10 py-2.5 shadow-sm dark:border-[#D4AF37]/80 dark:bg-[#2A171C]">
        {/* وردة يسار */}
        <span
          aria-hidden="true"
          className="absolute -left-3 flex h-7 w-7 items-center justify-center rounded-full border border-[#E5C158] bg-[#7A243A] text-[11px] text-[#F5DC8C] dark:bg-[#3A1E26]"
        >
          ✦
        </span>

        {/* اسم السورة */}
        <span className="text-[1.45rem] font-bold tracking-wide text-[#F9E7B2] sm:text-[1.65rem]">
          {surahName}
        </span>

        {/* وردة يمين */}
        <span
          aria-hidden="true"
          className="absolute -right-3 flex h-7 w-7 items-center justify-center rounded-full border border-[#E5C158] bg-[#7A243A] text-[11px] text-[#F5DC8C] dark:bg-[#3A1E26]"
        >
          ✦
        </span>
      </div>
    </div>
  );
}
