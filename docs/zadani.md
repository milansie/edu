# Brajnkraft — zadání

Brajnkraft je statický web na procvičování učiva pro 12letého uživatele. První předmět je angličtina (slovíčka z učebnice), později přibude matematika, případně další jazyky. Nejde o dlouhodobé učení se statistikami, ale o rychlé ad-hoc testy: vyber si, co procvičit, zahraj kolo, podívej se na výsledek.

## Cíle a necíle

- Cíl: dítě si samo spustí krátký test nad vybranou látkou a baví ho to. Vizuál je hravý a appka funguje hlavně na telefonu.
- Mimo scope: backend, skutečné přihlašování, dlouhodobé statistiky, spaced repetition, TTS/výslovnost, IPA, zvuky, sdílení mezi uživateli, platby.

## Constraints

- Čistě statický web, vanilla HTML/CSS/JS s ES moduly, žádný build step, žádný npm, žádné CDN ani externí služby za běhu (fonty a obrázky lokálně).
- Lokálně `python3 -m http.server` z kořene repa; kořen repa = kořen webu. Cesty relativní.
- Hosting Cloudflare Pages (auto-deploy z GitHubu `milansie/edu`), security hlavičky v `_headers` (CSP `script-src 'self'` apod.) po vzoru `personal-hub`.
- Mobile-first, dotykové ovládání na prvním místě; použitelné bez horizontálního scrollu od šířky 360 px. Desktop s klávesnicí funguje taky.
- UI česky.
- PWA (manifest, offline) je nice-to-have na konec; online provoz stačí.

## Architektura

- **Společný základ**: obrazovky (profil → předmět → nastavení kola → hra → výsledek), vzhled, sdílené komponenty.
- **Předmět = modul** v `subjects/<id>/`. Dodává kategorie a otázky a deklaruje, které typy her podporuje. Registrace na jednom místě (`js/registry.js`).
- **Typ hry = modul** v `js/games/`. Pracuje s obecnou otázkou (zadání → seznam přijatelných odpovědí), ne se „slovíčkem". Matematika otázky generuje místo čtení ze souboru (viz sekce Matematika — zlomky).
- **Design tokeny** v `css/tokens.css` — jediné místo pro barvy, fonty, rozměry, stíny.
- Čistá logika (normalizace a porovnání odpovědí, Levenshtein, sestavení kola, výběr distraktorů, parser dat) je oddělená od DOM a pokrytá testy.

## Angličtina — data

Jeden textový soubor na kategorii v `subjects/en/data/`, seznam kategorií v `subjects/en/data/index.json` (statický hosting neumí vylistovat adresář).

Formát souboru — jeden řádek = jedno slovo/fráze, vlevo anglicky, vpravo česky, více přijatelných překladů oddělených `|`:

```
# 6A Grammar and Vocabulary
3D printing = 3D tisk | 3D tiskárna
get a good grade = dostat dobrou známku
```

- Řádek začínající `#` je komentář (první může nést název kategorie, autoritativní je ale `index.json`), prázdné řádky se ignorují.
- Vícero přijatelných anglických tvarů lze stejně oddělit `|` vlevo.
- První český tvar je překlad ze sešitu (ten vyžaduje učitel), další tvary za `|` jsou přesnější významy, např. `stage = fáze | jeviště | pódium` — při psaní se uzná kterýkoliv. Text v závorce je jen poznámka: zobrazí se, ale při porovnání se ignoruje (nevyžaduje se ani neuznává).
- Identita slova = kategorie + anglický text (normalizovaný). Pozor: přepsání anglického textu „zapomene" uložené chyby k tomu slovu — u ad-hoc testů přijatelné.
- `index.json`: objekt `{ topics, categories }`. `topics` = pole `{ id, title, subtitle? }` (např. `unit6`, „Unit 6", „Umění a film"); `categories` = pole `{ id, file, title, topic }`, kde `topic` je `id` existujícího tématu (kategorie s neznámým tématem se přeskočí s varováním v konzoli).
- Přidání lekce = nový `.txt` + řádek v `categories` (případně nové téma v `topics`), žádná změna kódu.
- Seed data dodá uživatel; pro vývoj 2–3 ukázkové kategorie po 6–10 slovech.

## Dějepis — data

Jeden CSV soubor na kategorii v `subjects/history/data/`, seznam témat a kategorií v `subjects/history/data/index.json` (stejná struktura jako u angličtiny, soubory jsou `.csv`).

Formát souboru — export kartiček z NotebookLM: UTF-8 (BOM se toleruje), hlavička `Otázka;Odpověď`, oddělovač `;` (podle hlavičky i `,`), jeden řádek = jedna kartička:

```
Otázka;Odpověď
Kdo založil Řím podle pověsti?;Romulus.
"Co je to; a proč?";"Odpověď se středníkem; v uvozovkách."
```

- Pole mohou být v uvozovkách (`""` = uvozovka) a obsahovat oddělovač i konec řádku; prázdné řádky se ignorují, neplatný řádek se přeskočí s varováním v konzoli.
- Postup: fotky ze sešitu → NotebookLM → export kartiček jako CSV → kopie do `subjects/history/data/` → řádek v `categories` (případně téma v `topics`). Žádná změna kódu.
- Jen hra Kartičky (sebehodnocení), směr vždy otázka → odpověď, strany se jmenují „Otázka" / „Odpověď"; volba hry ani směru se nenabízí.
- Počet otázek v kole: 10 / 20 / 30, výchozí 30 (z velké sady se náhodně vybere). Dlouhý text na kartě se zobrazí menším písmem.
- Identita kartičky = kategorie + otázka (normalizovaná).

## Zeměpis — data

Téma „Biomy" (jedna kategorie „Biomy", `biomy.csv`) jako kartičky, stejně jako dějepis: CSV `Otázka;Odpověď` v `subjects/geo/data/`, seznam témat a kategorií v `subjects/geo/data/index.json`. Formát, parser (sdílený `subjects/history/parse.js`), počty otázek v kole i identita kartičky jsou stejné jako u dějepisu; nové kategorie se přidávají jen datově.

## Matematika — zlomky

Příklady se generují při každém kole znovu. Typy převzaté z pracovního listu (6. ročník), každý typ = jedna kategorie ve skupině „Zlomky":

| Kategorie | Zadání | Odpověď |
|---|---|---|
| Krácení | 12/42 = ? | zlomek v základním tvaru, nebo celé číslo |
| Na smíšené číslo | 17/5 = ? | smíšené číslo |
| Smíšené číslo na zlomek | 5 1/5 = ? | zlomek |
| Rozšiřování | 3/4 (· 4) = ? | zlomek |
| Porovnávání | 3/7 ? 5/7 (stejný jmenovatel nebo stejný čitatel) | `<` / `>` |
| Část z celku | 3/5 z 120 = ? | celé číslo |
| Na desetinné číslo | 3/4 = ? | desetinné číslo (uznává se `,` i `.`) |
| Řazení | 3/8 1/2 1/4 5/8 → seřaď | pořadí ťuknutím |
| Sčítání – stejný jmenovatel | 2/7 + 3/7 = ? | libovolný správný tvar (typ `value`) |
| Sčítání – různý jmenovatel | 1/4 + 1/6 = ? | libovolný správný tvar (typ `value`) |
| Odčítání – stejný jmenovatel | 5/7 − 2/7 = ? | libovolný správný tvar (typ `value`), rozdíl je vždy kladný |
| Odčítání – různý jmenovatel | 5/6 − 1/4 = ? | libovolný správný tvar (typ `value`), rozdíl je vždy kladný |
| Násobení zlomků | 2/3 · 3/5 = ? | libovolný správný tvar (typ `value`) |
| Dělení zlomků | 2/3 : 4/5 = ? | libovolný správný tvar (typ `value`) |
| Složené zlomky | (2/3) / (4/5) = ? | libovolný správný tvar (typ `value`) |

Typ odpovědi `value` (políčka celá část – nepovinná, čitatel, jmenovatel): uznává se nepravý zlomek v základním tvaru i smíšené číslo (9/7 i 1 2/7); celý výsledek jen jako celé číslo.

**Obtížnost 1–5**: úroveň se volí posuvníkem v nastavení kola (popisky 1–5), výchozí je 1 = základní chování popsané výše. Vyšší úrovně zvětšují jmenovatele, činitele, celé části a násobky (každá kategorie má tabulku parametrů ve svém souboru) a přidávají těžší varianty: porovnávání od úrovně 3 se zlomky s různými jmenovateli a na úrovni 5 s těsnými dvojicemi (7/8 a 8/9); řazení od úrovně 3 s různými jmenovateli, od 4 jen s navzájem různými jmenovateli a na 5 s blízkými hodnotami; část z celku od úrovně 4 i s nepravými zlomky (5/4 z 36); převod na desetinné číslo s větším podílem nepravých zlomků a od úrovně 4 se jmenovateli 16, 40, 125, 200; sčítání se stejným jmenovatelem od úrovně 4 občas se třemi sčítanci; sčítání s různým jmenovatelem s většími jmenovateli a na úrovni 5 převážně nesoudělnými; odčítání se stejným jmenovatelem od úrovně 4 občas se dvěma odečítanými zlomky, odčítání s různým jmenovatelem stejně jako sčítání; násobení a dělení na úrovni 2 se zaručeným křížovým krácením, na 3 s celým číslem, na 4 se smíšeným číslem (u násobení i se třemi zlomky) a na 5 se dvěma smíšenými čísly (u násobení i se třemi zlomky s křížovým krácením); složené zlomky od zlomek/celé na úrovni 1 přes zlomek/zlomek na 2, křížové krácení a smíšená čísla na 3 až po součet/rozdíl se stejným jmenovatelem nebo celým číslem na 4 a různými malými jmenovateli na 5. Podmínky „hezkých" čísel výše platí pro úroveň 1.

- **Generátory** hlídají „hezká" čísla jako v pracovním listu: jmenovatele zhruba do 12–16 (u sčítání a odčítání s různým jmenovatelem společný jmenovatel nejvýše 36), část z celku vychází celá, u desetinných jen jmenovatele s konečným rozvojem (2, 4, 5, 8, 10, 20, 25, 50, 100). Každý generátor vrací zadání, správnou odpověď a postup řešení.
- **Výběr**: konkrétní kategorie, nebo „Náhodně" (všechny kategorie promíchané). Směr se u matematiky nevolí.
- **Délka kola**: výchozí 10 příkladů, volitelně 20.
- **Hra „Zápis"**: zlomky se vykreslují pod sebou (čitatel / čára / jmenovatel), u složených zlomků se čitatel i jmenovatel vykreslují rekurzivně nad a pod silnější hlavní zlomkovou čárou. Vstup přes vlastní klávesnici na obrazovce (0–9, `,`, ⌫, potvrdit) do políček podle typu odpovědi (celá část / čitatel / jmenovatel / číslo); u porovnávání dvě velká tlačítka `<` a `>`; u řazení se zlomky ťukají v pořadí od nejmenšího do čtyř políček (⌫ vrátí poslední, ✓ odešle; na klávesnici `1`–`4`). Na desktopu funguje i fyzická klávesnice.
- **Vyhodnocení**: hodnota se porovnává matematicky, ne textově. Správná hodnota v nezkráceném tvaru, kde se chce základní tvar → neuznává se, hláška „Správně, ale ještě zkrať". Celé číslo zapsané jako zlomek (3/1) → neuznává se, hláška „Zapiš jako celé číslo". Smíšené číslo musí mít zlomkovou část menší než 1.
- **Nápověda**: při procvičování jedné kategorie je nahoře vzor a pravidlo (z pracovního listu). V režimu „Náhodně" nápověda není.
- **Po chybě** se ukáže správná odpověď i postup (např. `120 : 5 = 24, 24 · 3 = 72`). Postup je i ve výsledku kola u chybných příkladů.

## Matematika — procenta

Druhé téma předmětu Matematika, generované stejně jako zlomky (přesná zlomková aritmetika, „hezká" čísla odzadu, slovní úlohy, postup po chybě, 5 úrovní). Kategorie (id mají předponu `pct-`):

| Kategorie | Zadání | Odpověď |
|---|---|---|
| Část z celku | 20 % ze 150 = ? / „Ve třídě je 30 žáků, 10 % má brýle." | desetinné číslo (`decimal`) |
| Celek z části | 10 % je 50. Kolik je 100 %? | desetinné číslo |
| Kolik procent | Kolik % je 15 z 60? | počet procent bez znaku % (`decimal`) |
| Snížení o procenta | 80 sníženo o 25 % = ? / „Mám 30 rohlíků, 10 % sním." | desetinné číslo |
| Zvýšení o procenta | 80 zvýšeno o 25 % = ? / „Mikina stála 400 Kč, zdražila o 10 %." | desetinné číslo |

- **„Hezká" čísla**: generátory počítají odzadu (zvolí se procento a základ tak, aby část vyšla celá, na úrovni 5 s nejvýš 1 desetinným místem); aritmetika je přes zlomky, žádné floaty. Zhruba polovina zadání je slovní; u předmětů na kusy (rohlíky, stránky, bonbony, nálepky, kuličky, jablka, otázky) jsou všechna čísla celá, u Kč, kg, km a l smí mít výsledek na úrovni 5 1 desetinné místo. Základ je vždy násobek 10, takže 1 % základu (mezikrok postupu) má nejvýš 1 desetinné místo. Každý příběh má vlastní uvěřitelný rozsah základu (např. štěně 10–30 kg, otázky 10–50, bonbony 10–100, kapesné 20–500 Kč, mikina 100–1000 Kč); základ leží v rozsahu min(strop úrovně, strop příběhu) a procenta, pro která by v něm zbyly méně než 3 možné základy, se u příběhu nepoužijí (základ se tak neopakuje). Příběh bez vhodných čísel se přegeneruje.
- **Obtížnost 1–5**: 1 = procenta 10, 25, 50, základ do 100 po desítkách; 2 = násobky 10 %, základ do 200 po desítkách; 3 = násobky 5 %, základ do 500 po desítkách; 4 = libovolné celé procento 1–99, základ do 1000; 5 = navíc 0,5 %, 2,5 %, 12,5 % a výsledky s 1 desetinným místem. Úlohy na celek mají na úrovních 4 a 5 jen násobky 5 % (na 5 navíc 0,5 %, 2,5 %, 12,5 %). Snížení je vždy pod 100 %, zvýšení nejvýš o 50 % (na úrovni 5 až 99 %).
- **Odpověď**: typ `decimal` u všech kategorií (uznává se `,` i `.`), aby čárka na klávesnici neprozrazovala typ výsledku.
- **Po chybě** se ukáže správná odpověď a postup přes 1 % (`1 % = 150 : 100 = 1,5`, `20 % = 1,5 · 20 = 30`; u snížení a zvýšení navíc `100 % − 25 % = 75 %`; u „kolik procent" zlomek rozšířený nebo zkrácený na jmenovatel 100: `15/60 = 25/100 = 25 %`).
- **Nápověda** (při jedné vybrané kategorii): pravidlo a vzorový příklad.

## Matematika — procenta a promile

Třetí téma předmětu Matematika („Procenta a promile“, id tématu `percent-permille`, kategorie s předponou `pm-`). Úlohy mají stejný tvar a generátor jako téma Procenta (stejná pravidla „hezkých“ čísel, postup přes 1 %), ale jednotka se u každé úlohy losuje: 50 % procenta (parametry a příběhy z tématu Procenta), 50 % promile. Téma Procenta zůstává beze změny.

| Kategorie | Zadání | Odpověď |
|---|---|---|
| Část z celku, Celek z části, Kolik procent nebo promile, Snížení, Zvýšení | stejné typy jako u procent, v % nebo ‰ („3 ‰ z 5000 = ?“, „Kolik ‰ je 15 z 5000?“) | desetinné číslo (`decimal`), u „kolik“ bez znaku |
| Převody % a ‰ | 25 % = ? ‰ → 250; 35 ‰ = ? % → 3,5 (směr se losuje) | desetinné číslo |

- **Promile**: zápis „3 ‰“ s mezerou; slovo „promile“ se neskloňuje („Kolik promile…“). Postup stejný jako u procent: `1 ‰ = 5000 : 1000 = 5`, `3 ‰ = 5 · 3 = 15`; u „kolik promile“ `15/5000 = 3/1000 = 3 ‰`. Snížení a zvýšení se u promile počítají přes část, aby se nikde nenásobilo číslem od 1000: `1 ‰ = 5000 : 1000 = 5`, `3 ‰ = 5 · 3 = 15`, `5000 − 15 = 4985` (nápověda kategorií snížení a zvýšení učí stejný postup přes část; u procent zůstává `100 % − 25 % = 75 %`). Holá úloha na celek se ptá „Kolik je celek (1000 ‰)?“ (u procent „Kolik je 100 %?“).
- **Základ** je u promile vždy násobek 100 (1 ‰ základu má nejvýš 1 desetinné místo), do 10000; platí pravidlo „nejméně 3 možné základy“. Předložka „ze“ se před tisíci volí podle slova před „tisíc“ (ze 6000, ze 7000, jinak z).
- **Obtížnost ‰ (1–5)**: 1 = 1, 5, 10, 50 ‰, základ násobek 1000 do 5000; 2 = 1–10 ‰ a násobky 10 ‰ do 100 ‰; 3 = libovolné celé ‰ 1–100; 4 = libovolné celé ‰ do 999 (u části, snížení a zvýšení); u celku a „kolik promile“ jen násobky 5 ‰ do 100 ‰, aby se dělilo a krátilo malými čísly; 5 = totéž a navíc 0,5 a 2,5 ‰ a výsledky s 1 desetinným místem. Zvýšení je nejvýš o 100 ‰ (úrovně 1–3), 200 ‰ (úroveň 4) a 500 ‰ (úroveň 5). Na úrovních 4–5 je u části, snížení a zvýšení se sazbou nad 100 ‰ základ násobek 1000, takže 1 ‰ vyjde celé a násobí se jen trojcifernou sazbou („5000 sníženo o 614 ‰“: 1 ‰ = 5, 614 ‰ = 5 · 614).
- **Příběhy ‰**: vlastní, s velkými základy (vadné součástky v továrně, obyvatelé města, sůl v mořské vodě, semínka, žáci velké školy, chybné balíky na poště, sklad obilí, přehrada); každý má rozsah základu `min`/`max` a případně `maxRate` (nejvyšší uvěřitelná sazba).
- **Převody**: úrovně 1–2 násobky 10 % / 100 ‰, 3 celá procenta (promile násobky 10), 4 promile nedělitelná 10 (výsledek v desetinných procentech), 5 i desetinná procenta (0,5 % = 5 ‰).

## Fyzika — hustota

Příklady se generují při každém kole znovu (předmět Fyzika, postava Sir Isaac Gravitón, přezdívka Physique), dvě témata: „Hustota" a „Rychlost" (viz dále). Téma „Hustota" má kategorie:

| Kategorie | Zadání | Odpověď |
|---|---|---|
| Převody jednotek | 2,5 l = ? ml (hmotnost, objem, od úrovně 4 i hustota) | desetinné číslo (typ `decimal`) |
| Výpočet hustoty | z hmotnosti a objemu, „hustotu zapiš v kg/m³" | desetinné číslo |
| Výpočet hmotnosti | z hustoty a objemu | desetinné číslo |
| Výpočet objemu | z hmotnosti a hustoty | desetinné číslo |
| Z čeho je předmět | hmotnost a objem předmětu + nabídka 4 materiálů s hustotami | název materiálu (typ `text`) |

- **Jednotky**: hmotnost g, kg, t; objem cm³, ml, l, dm³, m³; hustota g/cm³, kg/l, kg/dm³, kg/m³. Veškerá aritmetika je přes zlomky (`js/core/fraction.js`), žádné floaty; jednotky a převody jsou v `subjects/physics/units.js`.
- **„Hezká" čísla**: generátory počítají odzadu (zvolí se hustota a objem, hmotnost vyjde přesně); zadané hodnoty i výsledek mají nejvýš 1 desetinné místo a vejdou se do políčka odpovědi (celá část nejvýš 6 číslic, celý zápis nejvýš 7 znaků), jinak se hodnoty přegenerují.
- **Slovní úlohy**: zhruba polovina zadání je s příběhem Sira Isaaca; u hmotnosti a objemu s materiálem z tabulky (`subjects/physics/materials.js`: korek, smrkové dřevo, benzín, led, voda, beton, sklo, hliník, titan, zinek, cín, železo, měď, stříbro, olovo, rtuť, zlato, platina; každý s hustotou v g/cm³ a skupenstvím). Hustoty v tabulce jsou navzájem různé. Úlohy „z čeho je předmět" nabízejí 4 materiály s hustotami lišícími se po dvou nejméně o 0,5 g/cm³.
- **Typ odpovědi `text`**: jedno textové pole (místo klávesnice s číslicemi); `expected` je pole uznávaných názvů, porovnává se bez diakritiky a velikosti písmen (`zelezo` = `Železo`). Typ je obecný a hra „Zápis" ho podporuje pro libovolný předmět.
- **Obtížnost 1–5**: 1 = g + cm³ (resp. kg + dm³) bez převodů, celá čísla v zadání; 2 = i ml a l, zadání s 1 desetinným místem; 3 = jeden převod (kg↔g, l↔cm³, dm³↔cm³); 4 = i m³ a t, hustota většinou v kg/m³, převody g/cm³ ↔ kg/m³; 5 = libovolná kombinace jednotek, dva i více převodů.
- **Po chybě** se ukáže správná odpověď a postup (převod jednotek, dosazení do vzorce, výsledek; u „z čeho je" i „ρ = 7,1 g/cm³ → zinek").
- **Nápověda** (při jedné vybrané kategorii): vzorec ρ = m / V (resp. m = ρ · V, V = m / ρ) a převodní vztahy jednotek.

## Fyzika — rychlost

Druhé téma předmětu Fyzika, generované stejně jako hustota (zlomková aritmetika, „hezká" čísla odzadu, slovní úlohy, postup po chybě, 5 úrovní). Kategorie (id mají předponu `speed-`):

| Kategorie | Zadání | Odpověď |
|---|---|---|
| Převody rychlosti | 36 km/h = ? m/s (na úrovni 5 i m/min) | desetinné číslo (`decimal`) |
| Výpočet rychlosti | z dráhy a času, „rychlost zapiš v km/h" | desetinné číslo |
| Výpočet dráhy | z rychlosti a času | desetinné číslo |
| Výpočet času | z dráhy a rychlosti | desetinné číslo |
| Porovnání rychlostí | dvě rychlosti v různých jednotkách (`72 km/h ? 15 m/s`) | `<` nebo `>` (typ `relation`, rovnost se nevygeneruje) |
| Seřazení rychlostí | čtyři různé rychlosti v různých jednotkách | pořadí od nejmenší (typ `order`) |
| Jízdní řád | „vyjel v 7:15, v 8:30 dojel do místa vzdáleného 48 km" | průměrná rychlost v km/h (`decimal`) |
| Úseky cesty | tři úseky se zadanou dráhou a časem (25 km za 28 min; 3200 m za 5 min; 1 h 12 min a 72 km), „ve kterém úseku jel nejpomaleji / nejrychleji"; v postupu rychlost každého úseku zaokrouhlená na 0,1 km/h (≈) | číslo úseku 1–3 (typ `integer`) |

- **Jednotky**: dráha m, km; čas s, min, h (u úseků od úrovně 4 i zápis „1 h 12 min", na úrovni 5 i s); rychlost m/s, km/h, m/min. Výpočty i úseky nekombinují dráhu v m s časem v h (ani v zápisu „X h Y min“); dráha v m má v úsecích nejvýš 4 číslice (do 9900 m). Výsledek se vždy požaduje v jednotce dané zadáním, dítě podle potřeby převádí. Převod rychlosti mezi km/h a m/min se neprocvičuje.
- **„Hezká" čísla**: zadané hodnoty i výsledek mají nejvýš 1 desetinné místo (např. 42,6 km/h); porovnávané a řazené rychlosti i rychlosti úseků se liší aspoň o úrovní danou relativní mez (u úseků počítanou z přesných hodnot, ne ze zaokrouhlených), takže je odpověď jednoznačná. Úseky mají dráhu celou nebo s 1 desetinným místem v km, v m na stovky (jen u krátkých úseků), a libovolný čas v celých minutách (hodnota rychlosti se dopočítá, nemusí být celá). Čas „7:15 → 8:30" je jen v zadání jízdního řádu, odpovědí je vždy číslo.
- **Slovní úlohy**: zhruba polovina zadání výpočtů je s hrdinou (automobil, autobus, vlak, cyklista, žák na koloběžce, chodec, vlaštovka, gepard; u úseků bez geparda) s uvěřitelnými rychlostmi, jednotkami a dobou pohybu; jízdní řád a úseky jsou vždy slovní.
- **Obtížnost 1–5**: 1 = celá čísla bez převodu (km + h → km/h, m + s → m/s), převody jen násobky 3,6; 2 = jeden převod (min → h, m → km); 3 = desetinná čísla v zadání; 4 = převod vstupu i výstupu; 5 = všechny kombinace včetně m/min a jemnější časy.
- **Nápověda** (při jedné vybrané kategorii): vzorec v = s / t (resp. s = v · t, t = s / v) a převodní vztahy (1 m/s = 3,6 km/h).

## Nastavení kola

- **Téma**: před nastavením kola se vybírá téma předmětu (obrazovka se ukazuje i při jediném tématu); nastavení nabízí jen kategorie zvoleného tématu.
- **Kategorie**: jedna, více, nebo vše (v rámci zvoleného tématu).
- **Směr**: EN→CZ, CZ→EN, oba (pak se směr losuje po otázkách).
- **Typ hry**: kartičky, výběr ze 4, psaní, pexeso.
- **Obtížnost** (jen předměty s úrovněmi, dnes matematika a fyzika): posuvník 1–5, výchozí 1.
- **Počet otázek**: defaultně celá výběrová sada, volitelně omezit (např. 10 / 20).
- Slova, ve kterých profil dřív chyboval, se do kola zařazují přednostně (při omezení počtu mají přednost, jinak jdou na začátek).
- Chybně zodpovězené slovo se v rámci kola jednou vrátí na konec fronty.

## Typy her

1. **Kartičky** — tap otočí, pak „umím / neumím" (tlačítka nebo swipe). Sebehodnocení; „neumím" se počítá jako chyba.
2. **Výběr ze 4** — distraktory přednostně ze stejné kategorie; když nestačí, z ostatních vybraných kategorií, pak z celého předmětu. Žádná z nabídek nesmí být také správnou odpovědí (synonyma).
3. **Psaní** — zadání v jednom jazyce, odpověď napsat ve druhém. Tolerance:
   - ignoruje velikost písmen, mezery na okrajích a vícenásobné mezery;
   - u angličtiny ignoruje úvodní `a` / `an` / `to` (na obou stranách porovnání);
   - ignoruje text v závorce, koncové `…`/`...` a bere pomlčku jako mezeru (`record-breaking` = `record breaking`);
   - u češtiny chybějící diakritika = správně s upozorněním „pozor na háčky a čárky";
   - překlep o 1 znak (Levenshtein) u odpovědí od 4 znaků = chyba s mírnou hláškou „Skoro! Správně je …" a zvýrazněnými chybnými písmeny; počítá se jako chyba jako každá jiná;
   - uznává se kterákoliv z přijatelných odpovědí; uznává se i jiná položka se shodným zadáním (synonyma, např. „film"/„movie" → „film").
   - Jazyk každé strany deklaruje předmět (`langs`), podle něj se vyhodnocuje `a/an/to` a diakritika.
   - Vstup: `autocapitalize="off"`, `autocorrect="off"`, `spellcheck="false"`, Enter = potvrdit.
4. **Pexeso** — otočené karty, hledají se dvojice EN–CZ. Po 6 párech na hrací plochu (3×4, vejde se na 360 px); větší sada = více ploch za sebou. Časovač ani nátlak.

## Výsledek kola

Skóre, 1–3 hvězdy podle úspěšnosti, seznam chybných slov se správnou odpovědí, tlačítka „Zopakovat chybná" a „Nové kolo". Zpětná vazba krátká, pozitivní, ne infantilní.

## Profily

- Lokální profily bez hesla (jméno + avatar z vestavěné sady ve stylu pixel-art), výběr na úvodní obrazovce, založení nového v jednom kroku, smazání s potvrzením.
- Účel: když si appku půjčí kamarád, nepokazí data jinému profilu. Nejde o zabezpečení (rodičovská kontrola s PINem je samostatná funkce, viz Rodičovská kontrola).
- Per profil v `localStorage`: poslední nastavení kola a chybná slova (čítač; správná odpověď ho snižuje, na nule slovo z chybných zmizí).
- Data mají verzi schématu; nevalidní/poškozená data se nesmí shodit appku (fallback na prázdný profil).

## Rodičovská kontrola

Rodič na úvodní obrazovce (tlačítko „Rodič“ pod dlaždicemi předmětů, trasa `#/parent`) zadá dvakrát čtyřmístný PIN a zahájí session. Dokud session běží, sčítají se výsledky; dítě vidí jen nenápadný zámek v hlavičce a na úvodní obrazovce tlačítko „Kontrola běží“. Stejným PINem rodič zobrazí statistiku a zvolí „Pokračovat“ (session běží dál) nebo „Ukončit kontrolu“ (s potvrzením, data se smažou). Statistika se po odchodu z obrazovky skryje, další vstup znovu vyžaduje PIN. Session přežije reload stránky. Během hry lze statistiku otevřít klikem na zámek v hlavičce jako překryv nad rozehraným kolem (po zadání PINu); kolo se tím nepřeruší a „Ukončit kontrolu“ zámek z hlavičky odstraní.

- **Co se počítá:** jen první pokusy (opakování chybné otázky se nezapočítá), po předmětu › tématu › kategorii: počet příkladů, dobře, špatně. Zápis je v `round.answer` (obaluje ho `js/app.js`), logika je v `js/core/parental.js`. Předmět bez kategorií se zapisuje pod téma.
- **Úložiště:** `localStorage`, klíč `brajnkraft.parental`, schéma `{ version: 1, startedAt, salt, pinHash, failed, lockedUntil, stats }`; `stats` je mapa `"<předmět>/<téma>/<kategorie>"` → `{ subject, topic, category, total, correct }` (titulky pro zobrazení). Poškozená data nebo neznámá verze = žádná session. Nejde-li `localStorage` použít, tlačítko se nezobrazí a zápis statistik je no-op.
- **PIN:** přesně 4 číslice (`^\d{4}$`), neukládá se; ukládá se `SHA-256(salt + PIN)` (hex, `crypto.subtle`) s náhodnou 16B solí z `crypto.getRandomValues`.
- **Throttling:** po 5 chybných pokusech zámek na 60 s (`failed`, `lockedUntil`); během zámku se PIN neověřuje, správný PIN čítač vynuluje.
- **Model hrozby:** ochrana proti dítěti u zařízení, ne proti útočníkovi. Čtyřmístný PIN lze offline hrubou silou zjistit z uloženého hashe a kdo smaže data prohlížeče, session zruší.

## Vizuál a UX

- **Identita**: název Brajnkraft, pixel-art logo mozku (`assets/logo-brain.svg`, použité i jako favicon).
- **Maskot Brajník** s náhodnými hláškami na úvodní obrazovce a hláškami podle pásma skóre na výsledku kola (`js/quips.js`, čistá logika s testy).
- **Postavy předmětů** v `assets/` (čistě dekorativní obrázky, `alt=""`): Tea-Rex (angličtina), Kalkulátoro Zlomkini (matematika), Pizzarius Maximus (dějepis), Kapitán Kompas (zeměpis), Sir Isaac Gravitón (fyzika).
- **Přezdívky předmětů** na dlaždicích: Engliš, Matyka (s přeškrtnutým „y" opraveným na „i"), Děják, Zeměkoulopis, Physique.
- **Jména postav** jsou vidět v textu: v nápovědě u matematiky („Kalkulátoro Zlomkini radí:") a pod obrázkem postavy na obrazovce výběru tématu.
- V `js/registry.js` má předmět volitelná pole `image` (`{ src, alt }`, `alt` = jméno postavy) a `nickname` (pole částí; část `{ wrong, fix }` = přeškrtnutý překlep s opravou). Bez nich se zobrazí textová ikona a `title`.

- Barevně a hravě, spíš „klučičí" styl — inspirace Minecraft / Brawl Stars (sytě barevné bloky, výrazné obrysy, pixelový font na nadpisy, čitelný font na obsah). Ne pastelové/jednorožcové.
- Animace (otočení karty, odměna při dobrém výsledku), respektuje `prefers-reduced-motion`.
- Velká tlačítka, žádný text navíc, jedna věc na obrazovce, žádný scroll uprostřed cvičení.
- Dostatečný kontrast; klávesnice na desktopu: mezerník = otočit, šipky = umím/neumím, Enter = potvrdit, čísla 1–4 = volba.
- Tmavý režim přes tokeny podle `prefers-color-scheme` — nice-to-have.

## Postup po fázích

Po každé fázi stop a krátké shrnutí (co funguje, co se předpokládalo, co by se dalo udělat jinak). Stav vede `docs/roadmap.md`.

1. **Fáze 1** — kostra, registry, tokeny a vizuální styl, předmět EN s parserem dat a ukázkovými kategoriemi, nastavení kola, kartičky, výběr ze 4, výsledková obrazovka. Bez ukládání.
2. **Fáze 2** — psaní (tolerance + testy), pexeso, profily, chybná slova a jejich preference, pamatování posledního nastavení.
3. **Fáze 3** — `_headers`, README, deploy na Cloudflare Pages, případně PWA.

## Akceptační kritéria

- Běží přes `python3 -m http.server` bez jakékoliv instalace, žádná externí síťová volání za běhu.
- Přidání kategorie slovíček = jen data, žádná změna kódu.
- Na 360 px šířky vše použitelné bez horizontálního scrollu.
- Po reloadu zůstane profil, poslední nastavení a chybná slova (od fáze 2).

## Testování

- Unit testy čisté logiky přes `node --test` (`*.test.js` vedle zdrojáku), bez frameworku.
- UI ručně na telefonu a desktopu (uživatel).
