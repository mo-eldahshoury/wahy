import React from "react";
import type { Surah } from "@/types";
import type { QulPageData, QulWord } from "./loader";
import { SurahHeaderFrame } from "./SurahHeaderFrame";
import { AyahMarker } from "./AyahMarker";

export interface QulPageProps {
  data: QulPageData;
  surahs?: Surah[];
  activeKey?: string;
  selectedKey?: string;
  showAyahMarkers?: boolean;
  onSelect?: (surah: number, ayah: number, text: string) => void;
}

type Segment = { text: string; rule?: string };
type Block =
  | { type: "surah"; id: string; surah: number }
  | { type: "basmallah"; id: string }
  | { type: "verses"; id: string; words: QulWord[] };

const BASMALLAH_UTHMANI = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

function parseSegments(raw: string): Segment[] {
  if (!raw.includes("<") && !raw.includes(">")) return [{ text: raw }];

  const normalized = raw.replace(/<\/?rule[^>]*>/gi, (m) => {
    if (m.startsWith("</")) return "[[END]]";
    const cls = m.match(/class=["']?([^"'\s>]+)["']?/i)?.[1];
    return cls ? `[[R:${cls}]]` : "[[END]]";
  });

  const out: Segment[] = [];
  let rule: string | undefined;

  for (const part of normalized.split(/(\[\[R:[^\]]+\]\]|\[\[END\]\])/g)) {
    if (!part) continue;
    if (part.startsWith("[[R:")) rule = part.slice(4, -2);
    else if (part === "[[END]]") rule = undefined;
    else {
      const clean = part.replace(/[<>]/g, "");
      if (clean) out.push({ text: clean, rule });
    }
  }
  return out.length ? out : [{ text: raw.replace(/<[^>]*>/g, "") }];
}

function ruleClass(rule?: string): string {
  switch (rule) {
    case "madda_necessary":
    case "madda_obligatory":
    case "madda_permissible":
      return "text-[#B45309] dark:text-[#E59A5A]";
    case "madda_normal":
      return "text-[#854D0E] dark:text-[#E5C158]";
    case "idgham_wo_ghunnah":
    case "idgham_ghunnah":
    case "ikhfa":
    case "iqlab":
      return "text-[#0F766E] dark:text-[#8FD3C7]";
    case "ham_wasl":
    case "slnt":
      return "text-[#7A5C64] dark:text-[#C9B8A8]/75";
    default:
      return "";
  }
}

function buildBlocks(data: QulPageData): Block[] {
  const hasExplicitBasmallah = data.lines.some((l) => l.type === "basmallah");
  const blocks: Block[] = [];
  let buffer: QulWord[] = [];
  let i = 0;

  const flush = () => {
    if (buffer.length) {
      blocks.push({ type: "verses", id: `v-${i++}`, words: buffer });
      buffer = [];
    }
  };

  for (const line of data.lines) {
    if (line.type === "surah_name") {
      flush();
      const s = line.surah ?? 0;
      blocks.push({ type: "surah", id: `s-${line.n}-${s}`, surah: s });
      if (!hasExplicitBasmallah && s !== 1 && s !== 9) {
        blocks.push({ type: "basmallah", id: `b-auto-${line.n}-${s}` });
      }
      continue;
    }
    if (line.type === "basmallah") {
      flush();
      blocks.push({ type: "basmallah", id: `b-${line.n}` });
      continue;
    }
    if (line.words?.length) buffer.push(...line.words);
  }
  flush();
  return blocks;
}

export function QulPage({
  data,
  surahs,
  activeKey,
  selectedKey,
  showAyahMarkers = false,
  onSelect,
}: QulPageProps) {
  const fontFamily = data.font
    ? `"${data.font}", "UthmanicHafs", serif`
    : '"UthmanicHafs", serif';

  const blocks = buildBlocks(data);

  return (
    <section
      dir="rtl"
      className="rounded-2xl border border-[var(--wahy-border,#8E354A)]/25 bg-transparent px-4 py-5 text-[var(--wahy-text,inherit)] dark:border-[#D4AF37]/25 sm:px-7 sm:py-6"
      style={{ fontFamily }}
    >
      <div className="space-y-4">
        {blocks.map((block) => {
          if (block.type === "surah") {
            const title =
              surahs?.find((s) => s.number === block.surah)?.name ??
              `سُورَةُ ${block.surah}`;
            return <SurahHeaderFrame key={block.id} surahName={title} />;
          }

          if (block.type === "basmallah") {
            return (
              <p
                key={block.id}
                className="my-2 text-center text-[1.75rem] font-semibold text-[#6B1D2F] dark:text-[#F2CE6B] sm:text-[2rem]"
              >
                {BASMALLAH_UTHMANI}
              </p>
            );
          }

          return (
            <p
              key={block.id}
              className="m-0 text-justify text-[1.55rem] leading-[2.35] [text-align-last:center] sm:text-[1.8rem]"
            >
              {block.words.map(([surah, ayah, text], idx) => {
                const key = `${surah}-${ayah}`;
                const isFirst = ayah !== block.words[idx - 1]?.[1];
                const isLast = ayah !== block.words[idx + 1]?.[1];
                const isActive = activeKey === key || selectedKey === key;
                const segments = parseSegments(text);

                return (
                  <React.Fragment key={`${key}-${idx}`}>
                    <span
                      id={isFirst ? `ayah-${key}` : undefined}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelect?.(surah, ayah, text)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelect?.(surah, ayah, text);
                        }
                      }}
                      className={`cursor-pointer rounded px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#8E354A] dark:focus-visible:outline-[#E5C158] ${
                        isActive
                          ? "bg-[#8E354A]/15 text-[#6B1D2F] dark:bg-[#E5C158]/25 dark:text-[#FFE79E]"
                          : "hover:bg-[#8E354A]/8 dark:hover:bg-[#E5C158]/12"
                      }`}
                    >
                      {segments.map((seg, sIdx) => (
                        <span key={sIdx} className={ruleClass(seg.rule)}>
                          {seg.text}
                        </span>
                      ))}
                    </span>
                    {showAyahMarkers && isLast && (
                      <AyahMarker ayahNumber={ayah} />
                    )}{" "}
                  </React.Fragment>
                );
              })}
            </p>
          );
        })}
      </div>
    </section>
  );
}
