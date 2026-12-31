import React from "react";

interface MushafPageFrameProps {
  children: React.ReactNode;
  className?: string;
}

export function MushafPageFrame({
  children,
  className = "",
}: MushafPageFrameProps) {
  return (
    <section
      className={`relative w-full rotate-0 rounded-2xl border-2 border-[#8E354A]/75 bg-[#4A1422] p-3 text-[#FBF4E4] shadow-lg dark:border-[#D4AF37]/65 dark:bg-[#12100E] sm:p-5 ${className}`}
    >
      <div className="pointer-events-none absolute inset-1.5 rounded-[14px] border border-[#D4AF37]/55" />
      <div className="pointer-events-none absolute inset-2.5 rounded-[11px] border border-dashed border-[#E5C158]/40" />
      <div className="relative z-10">{children}</div>
    </section>
  );
}
