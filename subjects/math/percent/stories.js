/**
 * Tvary počitatelných předmětů `[1. pád jednotného čísla, 2–4, 5 a více, 4. pád jednotného čísla]`; tvar pro 1 kus
 * v 4. pádě („přečetl jsem 1 stránku“) se vybírá třetím argumentem `cnt`.
 */
const ROHLIK = ['rohlík', 'rohlíky', 'rohlíků', 'rohlík'];
const BONBON = ['bonbon', 'bonbony', 'bonbonů', 'bonbon'];
const STRANKA = ['stránka', 'stránky', 'stránek', 'stránku'];
const JABLKO = ['jablko', 'jablka', 'jablek', 'jablko'];
const KULICKA = ['kulička', 'kuličky', 'kuliček', 'kuličku'];
const NALEPKA = ['nálepka', 'nálepky', 'nálepek', 'nálepku'];

/**
 * Slovní úlohy podle kategorie (`part`, `whole`, `rate`, `decrease`, `increase`). Každá úloha je
 * `{ countable, min, max, text(q, f) → věta zadání }`: `countable` = předmět se počítá na kusy (vše je celé číslo),
 * `min` a `max` = rozsah základu (celku), ve kterém je příběh uvěřitelný (strop úrovně z `LEVELS` ho dále omezuje),
 * `maxRate` (nepovinné) = nejvyšší uvěřitelná sazba,
 * `q` = `{ base, part, rate, result }` (zlomky) a `f` = formátovače `num(v)`, `pc(v)` („20 %“), `cnt(v, tvary)`
 * („5 stránek“), `of(v, capital)` („z 60“, „ze 150“; s `capital` s velkým písmenem na začátku věty)
 * a slovo jednotky `word` („procent“ / „promile“) do otázky „Kolik …?“.
 */
export const STORIES = {
  part: [
    { countable: true, min: 10, max: 100, text: (q, f) => `Eva má ${f.cnt(q.base, BONBON, true)} a ${f.pc(q.rate)} z nich snědla. Kolik bonbonů snědla?` },
    { countable: true, min: 50, max: 500, text: (q, f) => `Kniha má ${f.cnt(q.base, STRANKA, true)}. Honza už přečetl ${f.pc(q.rate)}. Kolik stránek už přečetl?` },
    { countable: false, min: 20, max: 500, text: (q, f) => `Tomáš měl ${f.num(q.base)} Kč kapesného a ${f.pc(q.rate)} utratil. Kolik korun utratil?` },
    { countable: false, min: 10, max: 100, text: (q, f) => `V pytli je ${f.num(q.base)} kg brambor, ${f.pc(q.rate)} z nich je zkažených. Kolik kilogramů brambor je zkažených?` },
    { countable: false, min: 10, max: 100, text: (q, f) => `Trasa měří ${f.num(q.base)} km. Turisté už ušli ${f.pc(q.rate)} trasy. Kolik kilometrů ušli?` },
    { countable: false, min: 50, max: 1000, text: (q, f) => `V nádrži je ${f.num(q.base)} l vody. ${f.pc(q.rate)} vody se spotřebovalo. Kolik litrů vody se spotřebovalo?` },
  ],
  whole: [
    { countable: false, min: 20, max: 500, text: (q, f) => `Utratil jsem ${f.pc(q.rate)} kapesného, tedy ${f.num(q.part)} Kč. Kolik korun kapesného jsem měl?` },
    { countable: true, min: 50, max: 500, text: (q, f) => `Přečetl jsem ${f.cnt(q.part, STRANKA, true)}, což je ${f.pc(q.rate)} knihy. Kolik stránek má kniha?` },
    { countable: true, min: 10, max: 100, text: (q, f) => `Snědla jsem ${f.cnt(q.part, BONBON, true)}, což je ${f.pc(q.rate)} všech bonbonů v pytlíku. Kolik bonbonů bylo v pytlíku?` },
    { countable: false, min: 10, max: 100, text: (q, f) => `Zkažených je ${f.pc(q.rate)} brambor, to je ${f.num(q.part)} kg. Kolik kilogramů brambor je celkem?` },
    { countable: false, min: 10, max: 100, text: (q, f) => `Turisté ušli ${f.num(q.part)} km, což je ${f.pc(q.rate)} celé trasy. Kolik kilometrů měří celá trasa?` },
    { countable: false, min: 50, max: 1000, text: (q, f) => `Do nádrže se vešlo ${f.num(q.part)} l, což je ${f.pc(q.rate)} jejího objemu. Kolik litrů se do nádrže vejde celkem?` },
  ],
  rate: [
    { countable: true, min: 10, max: 50, text: (q, f) => `${f.of(q.base, true)} otázek jsem měl ${f.num(q.part)} správně. Kolik ${f.word} otázek jsem měl správně?` },
    { countable: false, min: 20, max: 500, text: (q, f) => `${f.of(q.base, true)} Kč kapesného jsem utratil ${f.num(q.part)} Kč. Kolik ${f.word} kapesného jsem utratil?` },
    { countable: true, min: 50, max: 500, text: (q, f) => `Kniha má ${f.cnt(q.base, STRANKA, true)}. Přečetl jsem ${f.cnt(q.part, STRANKA, true)}. Kolik ${f.word} knihy jsem přečetl?` },
    { countable: false, min: 10, max: 100, text: (q, f) => `${f.of(q.base, true)} kg brambor je ${f.num(q.part)} kg zkažených. Kolik ${f.word} brambor je zkažených?` },
    { countable: false, min: 10, max: 100, text: (q, f) => `Z trasy dlouhé ${f.num(q.base)} km jsme ušli ${f.num(q.part)} km. Kolik ${f.word} trasy jsme ušli?` },
    { countable: true, min: 10, max: 100, text: (q, f) => `V koši bylo ${f.cnt(q.base, JABLKO)}, ${f.num(q.part)} z nich bylo červených. Kolik ${f.word} jablek bylo červených?` },
  ],
  decrease: [
    { countable: true, min: 10, max: 100, text: (q, f) => `Mám ${f.cnt(q.base, ROHLIK, true)}. ${f.pc(q.rate)} z nich sním. Kolik rohlíků mi zbude?` },
    { countable: false, min: 100, max: 5000, text: (q, f) => `Bunda stála ${f.num(q.base)} Kč. Zlevnila o ${f.pc(q.rate)}. Kolik korun stojí teď?` },
    { countable: false, min: 10, max: 100, text: (q, f) => `V pytli bylo ${f.num(q.base)} kg mouky a ${f.pc(q.rate)} jsme spotřebovali. Kolik kilogramů mouky zbylo?` },
    { countable: false, min: 50, max: 1000, text: (q, f) => `V nádrži bylo ${f.num(q.base)} l vody. ${f.pc(q.rate)} vody vyteklo. Kolik litrů vody zbylo?` },
    { countable: true, min: 50, max: 500, text: (q, f) => `Kniha má ${f.cnt(q.base, STRANKA, true)}. Přečetl jsem ${f.pc(q.rate)} knihy. Kolik stránek mi zbývá přečíst?` },
    { countable: true, min: 10, max: 100, text: (q, f) => `V pytlíku bylo ${f.cnt(q.base, BONBON)}. ${f.pc(q.rate)} z nich jsem snědl. Kolik bonbonů zbylo?` },
  ],
  increase: [
    { countable: false, min: 100, max: 1000, text: (q, f) => `Mikina stála ${f.num(q.base)} Kč. Zdražila o ${f.pc(q.rate)}. Kolik korun stojí teď?` },
    { countable: false, min: 10, max: 30, text: (q, f) => `Štěně vážilo ${f.num(q.base)} kg. Jeho hmotnost vzrostla o ${f.pc(q.rate)}. Kolik kilogramů váží teď?` },
    { countable: false, min: 10, max: 200, text: (q, f) => `Cyklista ujel první den ${f.num(q.base)} km. Druhý den ujel o ${f.pc(q.rate)} víc. Kolik kilometrů ujel druhý den?` },
    { countable: true, min: 10, max: 500, text: (q, f) => `Ve sbírce bylo ${f.cnt(q.base, NALEPKA)}. Počet nálepek vzrostl o ${f.pc(q.rate)}. Kolik nálepek je ve sbírce teď?` },
    { countable: true, min: 10, max: 100, text: (q, f) => `Petr měl ${f.cnt(q.base, KULICKA, true)}. Jeho sbírka se zvětšila o ${f.pc(q.rate)}. Kolik kuliček má teď?` },
    { countable: false, min: 50, max: 200, text: (q, f) => `V kádi bylo ${f.num(q.base)} l vody. Objem vzrostl o ${f.pc(q.rate)}. Kolik litrů vody je v kádi teď?` },
  ],
};
