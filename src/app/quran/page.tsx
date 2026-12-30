import { Suspense } from "react";
import { getSurahs } from "@/features/quran/services/quranApi";
import { SurahIndex } from "@/features/quran/SurahIndex";

async function SurahListLoader() {
  try {
    const surahs = await getSurahs();
    return <SurahIndex surahs={surahs} />;
  } catch {
    return (
      <div className="wahy-card">
        تعذر تحميل فهرس السور. افتح التطبيق مرة واحدة بالإنترنت لتخزين الصفحات.
      </div>
    );
  }
}

export default function Quran() {
  return (
    <Suspense fallback={<div className="wahy-card">جارٍ التحميل...</div>}>
      <SurahListLoader />
    </Suspense>
  );
}
