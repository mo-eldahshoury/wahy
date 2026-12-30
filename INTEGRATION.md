# Ibn Kathir integration patch

Copy the included `src/` files into your existing Wahy project (overwriting the tafsir route). Then edit `src/features/quran/Reader.tsx`:

1. Add state: `const [tafsirSource,setTafsirSource]=useState<'muyassar'|'ibn-kathir'>('muyassar');`
2. Change `showTafsir(n:number)` to `showTafsir(n:number,source:'muyassar'|'ibn-kathir'=tafsirSource)`.
3. Change its fetch URL to: `` `/api/tafsir?surah=${surah.number}&ayah=${n}&source=${source}` ``.
4. In the tafsir dialog, add a labeled `<select>` with options `الميسر` (`muyassar`) and `ابن كثير (بالإنجليزية)` (`ibn-kathir`); its `onChange` should call `setTafsirSource(source); void showTafsir(selected,source)`.
5. Replace the static drawer heading with the selected source label; set the tafsir paragraph's `dir={tafsirSource==='ibn-kathir'?'ltr':'rtl'}`.

The Quran Foundation Content API may require OAuth client credentials and access authorization. Obtain approved API access from Quran Foundation and set `QF_ACCESS_TOKEN` and `QF_CLIENT_ID` on the server. Confirm the endpoint and authentication against your account's current API documentation before deployment. No secrets should be exposed in `NEXT_PUBLIC_` variables.

This patch provides a server-side adapter and route selection, but is not a verified end-to-end integration. The original project ZIP was not available in this execution environment, so the Reader component cannot be safely edited automatically. English Ibn Kathir must not be presented as Arabic.
