/**
 * Tvary počitatelných předmětů `[1. pád jednotného čísla, 2–4, 5 a více, 4. pád jednotného čísla]`; přívlastek
 * je součástí tvarů, aby souhlasil s číslovkou („3 vadné součástky“, „7 vadných součástek“).
 */
const SOUCASTKA = ['součástka', 'součástky', 'součástek', 'součástku'];
const VADNA = ['vadná součástka', 'vadné součástky', 'vadných součástek', 'vadnou součástku'];
const SEMINKO = ['semínko', 'semínka', 'semínek', 'semínko'];
const ZAK = ['žák', 'žáci', 'žáků', 'žáka'];
const BALIK = ['balík', 'balíky', 'balíků', 'balík'];
const CHYBNY = ['chybně adresovaný balík', 'chybně adresované balíky', 'chybně adresovaných balíků', 'chybně adresovaný balík'];
const CIZINEC = ['cizinec', 'cizinci', 'cizinců', 'cizince'];

/**
 * Slovní úlohy v promile podle kategorie (`part`, `whole`, `rate`, `decrease`, `increase`), tvar a význam polí
 * jako v `percent/stories.js`. Základy jsou velké (tisíce), protože promile se používá u velkých souborů;
 * `maxRate` omezuje sazbu tam, kde by vyšší hodnota byla neuvěřitelná. Sloveso s počitatelným podmětem se řídí
 * počtem přes `f.verb` („Vadná byla 1 součástka“, „Vadné byly 3 součástky“, „Vadných bylo 7 součástek“).
 */
export const STORIES = {
  part: [
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Továrna vyrobila ${f.cnt(q.base, SOUCASTKA, true)}, ${f.pc(q.rate)} z nich bylo vadných. Kolik součástek bylo vadných?` },
    { countable: true, min: 2000, max: 10000, maxRate: 100, text: (q, f) => `Město má ${f.num(q.base)} obyvatel a ${f.pc(q.rate)} z nich jsou cizinci. Kolik cizinců ve městě žije?` },
    { countable: false, min: 1000, max: 10000, maxRate: 50, text: (q, f) => `Mořská voda obsahuje ${f.pc(q.rate)} soli. Kolik kilogramů soli obsahuje ${f.num(q.base)} kg mořské vody?` },
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Zasadili jsme ${f.cnt(q.base, SEMINKO, true)}. Nevyklíčilo ${f.pc(q.rate)} z nich. Kolik semínek nevyklíčilo?` },
    { countable: true, min: 1000, max: 3000, maxRate: 100, text: (q, f) => `Škola má ${f.cnt(q.base, ZAK, true)} a ${f.pc(q.rate)} z nich chybí. Kolik žáků chybí?` },
    { countable: true, min: 1000, max: 10000, maxRate: 50, text: (q, f) => `Pošta zpracovala ${f.cnt(q.base, BALIK, true)}. Chybně adresováno bylo ${f.pc(q.rate)} balíků. Kolik balíků bylo chybně adresováno?` },
  ],
  whole: [
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Kontrola vyřadila ${f.cnt(q.part, VADNA, true)}, což je ${f.pc(q.rate)} všech vyrobených součástek. Kolik součástek továrna vyrobila?` },
    { countable: true, min: 2000, max: 10000, maxRate: 100, text: (q, f) => `Ve městě ${f.verb(q.part, ['žije', 'žijí', 'žije'])} ${f.cnt(q.part, CIZINEC)}, což je ${f.pc(q.rate)} všech obyvatel. Kolik obyvatel má město?` },
    { countable: false, min: 1000, max: 10000, maxRate: 50, text: (q, f) => `Ve vzorku mořské vody je ${f.num(q.part)} kg soli, což je ${f.pc(q.rate)} hmotnosti vzorku. Kolik kilogramů váží vzorek?` },
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `${f.verb(q.part, ['Nevyklíčilo', 'Nevyklíčila', 'Nevyklíčilo'])} ${f.cnt(q.part, SEMINKO)}, což je ${f.pc(q.rate)} zasazených semínek. Kolik semínek jsme zasadili?` },
    { countable: true, min: 1000, max: 3000, maxRate: 100, text: (q, f) => `${f.verb(q.part, ['Chybí', 'Chybějí', 'Chybí'])} ${f.cnt(q.part, ZAK)}, což je ${f.pc(q.rate)} všech žáků školy. Kolik žáků škola má?` },
    { countable: true, min: 1000, max: 10000, maxRate: 50, text: (q, f) => `Pošta našla ${f.cnt(q.part, CHYBNY, true)}, což je ${f.pc(q.rate)} všech zpracovaných balíků. Kolik balíků pošta zpracovala?` },
  ],
  rate: [
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Továrna vyrobila ${f.cnt(q.base, SOUCASTKA, true)}. ${f.verb(q.part, ['Vadná byla', 'Vadné byly', 'Vadných bylo'])} ${f.cnt(q.part, SOUCASTKA)}. Kolik ${f.word} součástek bylo vadných?` },
    { countable: true, min: 2000, max: 10000, maxRate: 100, text: (q, f) => `Město má ${f.num(q.base)} obyvatel, z toho ${f.cnt(q.part, CIZINEC)}. Kolik ${f.word} obyvatel tvoří cizinci?` },
    { countable: false, min: 1000, max: 10000, maxRate: 50, text: (q, f) => `${f.of(q.base, true)} kg mořské vody je ${f.num(q.part)} kg soli. Kolik ${f.word} soli je v mořské vodě?` },
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Zasadili jsme ${f.cnt(q.base, SEMINKO, true)}. ${f.verb(q.part, ['Nevyklíčilo', 'Nevyklíčila', 'Nevyklíčilo'])} ${f.cnt(q.part, SEMINKO)}. Kolik ${f.word} semínek nevyklíčilo?` },
    { countable: true, min: 1000, max: 3000, maxRate: 100, text: (q, f) => `Škola má ${f.cnt(q.base, ZAK, true)}. ${f.verb(q.part, ['Chybí', 'Chybějí', 'Chybí'])} ${f.cnt(q.part, ZAK)}. Kolik ${f.word} žáků chybí?` },
    { countable: true, min: 1000, max: 10000, maxRate: 50, text: (q, f) => `Pošta zpracovala ${f.cnt(q.base, BALIK, true)}, z toho ${f.cnt(q.part, CHYBNY)}. Kolik ${f.word} balíků bylo chybně adresovaných?` },
  ],
  decrease: [
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Zasadili jsme ${f.cnt(q.base, SEMINKO, true)}. Nevyklíčilo ${f.pc(q.rate)} z nich. Kolik semínek vyklíčilo?` },
    { countable: true, min: 2000, max: 10000, maxRate: 100, text: (q, f) => `Město mělo ${f.num(q.base)} obyvatel. Jejich počet klesl o ${f.pc(q.rate)}. Kolik obyvatel má město teď?` },
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Továrna vyrobila ${f.cnt(q.base, SOUCASTKA, true)}. ${f.pc(q.rate)} z nich bylo vadných a vyřadilo se. Kolik součástek zbylo?` },
    { countable: true, min: 1000, max: 3000, maxRate: 100, text: (q, f) => `Škola měla ${f.cnt(q.base, ZAK, true)}. ${f.pc(q.rate)} z nich odešlo na jinou školu. Kolik žáků škola má teď?` },
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Pošta měla doručit ${f.cnt(q.base, BALIK, true)}. ${f.pc(q.rate)} balíků se zpozdilo. Kolik balíků dorazilo včas?` },
    { countable: false, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Sklad obsahoval ${f.num(q.base)} kg obilí. ${f.pc(q.rate)} obilí se zkazilo. Kolik kilogramů obilí zbylo?` },
  ],
  increase: [
    { countable: true, min: 2000, max: 10000, maxRate: 100, text: (q, f) => `Město mělo ${f.num(q.base)} obyvatel. Jejich počet vzrostl o ${f.pc(q.rate)}. Kolik obyvatel má město teď?` },
    { countable: false, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Sklad obsahoval ${f.num(q.base)} kg obilí. Zásoba se zvětšila o ${f.pc(q.rate)}. Kolik kilogramů obilí je teď ve skladu?` },
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Továrna vyrobila ${f.cnt(q.base, SOUCASTKA, true)}. Další měsíc vyrobila o ${f.pc(q.rate)} víc. Kolik součástek vyrobila další měsíc?` },
    { countable: true, min: 1000, max: 3000, maxRate: 100, text: (q, f) => `Škola měla ${f.cnt(q.base, ZAK, true)}. Počet žáků vzrostl o ${f.pc(q.rate)}. Kolik žáků má škola teď?` },
    { countable: true, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Pošta zpracovala ${f.cnt(q.base, BALIK, true)}. Další den jich zpracovala o ${f.pc(q.rate)} víc. Kolik balíků zpracovala další den?` },
    { countable: false, min: 1000, max: 10000, maxRate: 100, text: (q, f) => `Přehrada obsahovala ${f.num(q.base)} m³ vody. Objem vzrostl o ${f.pc(q.rate)}. Kolik metrů krychlových vody je v přehradě teď?` },
  ],
};
