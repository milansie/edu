# Roadmap

Specifikace: [zadani.md](zadani.md).

## Fáze 1 — kostra, kartičky, výběr ze 4

- [x] Kostra appky, obrazovky a navigace, `js/registry.js`
- [x] `css/tokens.css` a hravý vizuální styl (mobile-first)
- [x] Předmět EN: parser textového formátu, `index.json`, ukázkové kategorie
- [x] Nastavení kola (kategorie, směr, typ hry, počet otázek)
- [x] Výběr tématu mezi předmětem a nastavením kola
- [x] Kartičky
- [x] Výběr ze 4 (distraktory, kontrola synonym)
- [x] Výsledková obrazovka
- [x] Unit testy (parser, sestavení kola, distraktory)

## Fáze 2 — psaní, pexeso, profily

- [x] Psaní + tolerance odpovědí (normalizace, diakritika, Levenshtein, ignorovat text v závorce) + testy
- [x] Předmět deklaruje jazyk každé strany (pro toleranci `a/an/to` a diakritiky)
- [ ] Hláška při výběru kategorií bez slov (teď „Hrát" tiše nic neudělá)
- [ ] Pexeso
- [ ] Lokální profily (jméno + avatar)
- [ ] Chybná slova per profil a jejich preference v kole
- [ ] Pamatování posledního nastavení

## Matematika — zlomky

- [x] Zobecnění setupu/kola pro předmět bez směrů a s generovanými příklady
- [x] Zlomková aritmetika + generátory 10 kategorií + testy
- [x] Hra „Zápis" (vykreslení zlomků, klávesnice na obrazovce, vyhodnocení s hláškami, postup po chybě)
- [x] Vzor a pravidlo u jedné kategorie
- [x] Sčítání zlomků (stejný a různý jmenovatel, typ odpovědi `value`)
- [x] Řazení zlomků (4 zlomky od nejmenšího, pořadí ťuknutím)
- [x] Obtížnost zlomků 1–5 (posuvník v nastavení kola)
- [x] Odčítání zlomků (stejný a různý jmenovatel, typ odpovědi `value`)
- [x] Násobení, dělení a složené zlomky (typ odpovědi `value`, vykreslení složeného zlomku, 5 úrovní)

## Matematika — procenta

- [x] Téma Procenta (část, celek, kolik procent, snížení, zvýšení): generátory 5 kategorií přes zlomky, slovní úlohy, 5 úrovní, postup přes 1 % + testy
- [x] Téma Procenta a promile: generátor procent parametrizovaný jednotkou (% / ‰), 5 kategorií v náhodné jednotce + převody % ↔ ‰, vlastní příběhy a úrovně pro promile + testy

## Dějepis

- [x] Předmět Dějepis: kartičky z CSV (NotebookLM), téma Řím
- [x] Předmět bez stran a s jednou hrou (bez směru a volby hry, popisky Otázka/Odpověď, menší písmo u dlouhého textu)
- [ ] Další témata (nové CSV + řádek v `index.json`)
- [ ] Sjednocení loaderu s angličtinou do obecného předmětu „páry"

## Zeměpis

- [x] Zeměpis — připravovaná dlaždice (přezdívka Zeměkoulopis) a postava Kapitán Kompas, jména postav v nápovědě a u výběru témat
- [x] Zeměpis — data a kategorie (téma Biomy, kategorie Biomy), kartičky

## Fyzika — hustota

- [x] Předmět Fyzika (přezdívka Physique) a postava Sir Isaac Gravitón, hláška maskota
- [x] Tabulka materiálů, jednotky a převody přes zlomky, generátory 5 kategorií (převody, hustota, hmotnost, objem, z čeho je předmět) + testy
- [x] Obtížnost 1–5, slovní úlohy, postup po chybě, nápověda
- [x] Typ odpovědi `text` (textové pole ve hře „Zápis")
- [ ] Další témata fyziky

## Fyzika — rychlost

- [x] Téma Rychlost (dráha, čas): jednotky délky, času a rychlosti přes zlomky, generátory 8 kategorií (převody, rychlost, dráha, čas, porovnání, seřazení, jízdní řád, úseky cesty) + testy
- [x] Obtížnost 1–5, slovní úlohy, postup po chybě, nápověda

## Rodičovská kontrola

- [x] Session s 4místným PINem (hash se solí, throttling), statistika po předmětu › tématu › kategorii, jen první pokusy
- [x] Obrazovka `#/parent`, tlačítko na úvodní obrazovce, indikátor v hlavičce, persistence v `localStorage` + testy
- [ ] Později: export statistiky, historie více session

## Fáze 3 — nasazení

- [x] `_headers` (CSP a security hlavičky)
- [x] Přejmenování na Brajnkraft, vizuální identita: pixel logo/favicon, maskot Brajník s hláškami (`js/quips.js`), postavy a přezdívky předmětů (`image`, `nickname` v registry)
- [ ] README (spuštění, struktura, jak přidat kategorii / předmět)
- [ ] Deploy na Cloudflare Pages
- [ ] PWA (manifest, offline) — nice-to-have

## Nápady na později

- Zlomky: obrázek koláče u porovnávání/krácení, časová výzva, „najdi chybu"
- Další jazyky
- Reakce Brajníka během hry
