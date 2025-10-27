# Prompt Optimizer MCP Local

Egy helyi (local) MCP (Model Context Protocol) szerver, amely prompt optimalizálást végez **ANÉLKÜL, hogy külső API-t hívna**. Ez a szerver Claude Desktop-ban fut, és Claude saját képességeit használja a prompt optimalizáláshoz.

## Verzió 2.1.0 - Tools Alapú Működés

**🎉 ÚJ**: A szerver most **TOOLS-okat** használ resources helyett! Ez lehetővé teszi:
- Interaktív prompt optimalizálást paraméterekkel
- Validált inputokat
- Részletes hibaüzeneteket
- Bővíthető architektúrát

## Főbb jellemzők

- **API-mentes működés** - Nincs szükség külső API kulcsra vagy költségekre
- **Teljes adatvédelem** - Minden adat helyben marad, nem kerül harmadik félhez
- **Gyors válaszidő** - Nincs hálózati késleltetés külső API hívások miatt
- **4 fő tool** - Optimalizálás és elemzés
- **Magyar és angol nyelv** - Mindkét nyelven elérhető
- **Docker alapú** - Könnyen telepíthető és hordozható
- **TypeScript** - Típusbiztos, modern kódbázis

## Előnyök

✅ **Nincs API költség** - Nem kell fizetned semmilyen külső szolgáltatásért
✅ **Teljes adatvédelem** - A promptjaid nem hagyják el a gépet
✅ **Gyorsabb** - Nincs hálózati késleltetés
✅ **Egyszerű** - Csak Docker kell hozzá
✅ **Bővíthető** - Könnyen adhatsz hozzá új toolokat
✅ **Validált** - Minden input validálva van
✅ **Típusbiztos** - TypeScript támogatás

## Hogyan működik?

Ez az MCP szerver **TOOLS-okat** szolgáltat Claude Desktop számára. Amikor használod a toolokat:

1. A szerver fogadja a tool hívást a paraméterekkel
2. Validálja az inputokat
3. Generál egy optimalizált system promptot a paraméterek alapján
4. Visszaadja Claude-nak a promptot
5. Claude maga hajtja végre az optimalizálást/elemzést

Így **nincs szükség külső API hívásokra** - Claude saját képességeit használja!

## Elérhető Tools

### 1. optimize_prompt

Optimalizál egy nyers promptot professzionális AI promptá.

**Paraméterek:**
- `raw_prompt` (kötelező) - A nyers prompt amit optimalizálni szeretnél
- `optimization_level` (opcionális) - Optimalizálás szintje:
  - `basic` - Gyors, lényegretörő optimalizálás
  - `advanced` - Részletes optimalizálás (alapértelmezett)
  - `expert` - Maximálisan részletes optimalizálás
- `target_model` (opcionális) - Célmodell:
  - `claude` - Claude optimalizálások (alapértelmezett)
  - `gpt` - GPT optimalizálások
  - `gemini` - Gemini optimalizálások
  - `generic` - Általános optimalizálás
- `language` (opcionális) - Nyelv: `hu` (alapértelmezett) vagy `en`
- `context` (opcionális) - Extra kontextus az optimalizáláshoz

**Példa használat:**
```
Használd az optimize_prompt toolt:
- raw_prompt: "Írj nekem egy emailt"
- optimization_level: advanced
- target_model: claude
- language: hu
```

### 2. analyze_prompt

Elemez egy meglévő promptot és részletes visszajelzést ad.

**Paraméterek:**
- `prompt` (kötelező) - Az elemzendő prompt
- `language` (opcionális) - Nyelv: `hu` (alapértelmezett) vagy `en`
- `include_suggestions` (opcionális) - Adjon-e javítási javaslatokat (alapértelmezett: true)

**Értékelési dimenziók (1-10 skála):**
1. **Világosság** - Mennyire egyértelmű a feladat
2. **Kontextus** - Elegendő háttérinformáció
3. **Struktúra** - Logikus felépítés
4. **Specifikusság** - Konkrét mérőszámok, példák
5. **Hatékonyság** - Várható válasz minősége

**Példa használat:**
```
Használd az analyze_prompt toolt:
- prompt: "Te egy tapasztalt Python fejlesztő vagy. Írj nekem egy függvényt ami rendez egy listát."
- language: hu
- include_suggestions: true
```


### 3. improve_prompt

Fejleszt tovább egy már létező, működő promptot konkrét fejlesztési célok szerint. Ez nem alapvető optimalizálás (arra való az optimize_prompt), hanem célzott finomhangolás specifikus irányokba.

**Paraméterek:**
- `prompt` (kötelező) - A fejlesztendő prompt
- `improvement_goals` (kötelező) - Fejlesztési célok listája (tömb):
  - `add_examples` - Példák hozzáadása
  - `increase_specificity` - Specifikusabbá tétel
  - `add_constraints` - Constraintek hozzáadása
  - `improve_structure` - Struktúra javítása
  - `add_output_format` - Output formátum meghatározása
  - `add_chain_of_thought` - Gondolkodási lánc hozzáadása
  - `simplify` - Egyszerűsítés
  - `make_more_detailed` - Részletesebbé tétel
- `constraints` (opcionális) - Korlátozások objektum:
  - `max_length` - Maximális karakterszám
  - `preserve_sections` - Megtartandó prompt részek (tömb)
  - `tone` - Kívánt tónus (pl: formális, barátságos, technikai)
  - `style` - Kívánt stílus
- `language` (opcionális) - Nyelv: `hu` (alapértelmezett) vagy `en`

**Példa használat:**
```
Használd az improve_prompt toolt:
- prompt: "Te egy Python fejlesztő vagy. Írj nekem kódot."
- improvement_goals: ["add_examples", "add_output_format", "increase_specificity"]
- constraints: { "tone": "technikai", "max_length": 2000 }
- language: hu
```

### 4. validate_prompt

Ellenőrzi hogy egy prompt megfelel-e bizonyos minőségi kritériumoknak. Checklist-szerű validációt végez és részletes visszajelzést ad. **NEM optimalizál, csak ellenőriz.**

**Paraméterek:**
- `prompt` (kötelező) - Az ellenőrizendő prompt
- `requirements` (opcionális) - Validációs követelmények objektum:
  - `must_have_role` (boolean) - Kötelező-e a szerepkör definíció?
  - `must_have_examples` (boolean) - Kötelező-e példákat tartalmaznia?
  - `must_have_output_format` (boolean) - Kötelező-e output formátum specifikálása?
  - `must_have_constraints` (boolean) - Kötelező-e constrainteket tartalmaznia?
  - `min_clarity_score` (1-10) - Minimum világossági pontszám
  - `min_length` (number) - Minimum karakterszám
  - `max_length` (number) - Maximum karakterszám
  - `target_model_compatibility` - Célmodell kompatibilitás (`claude`, `gpt`, `gemini`, `generic`)
  - `forbidden_phrases` - Tiltott kifejezések listája (tömb)
- `strictness` (opcionális) - Validáció szigorúsága:
  - `lenient` - Megengedő (kis hiányosságok WARNING)
  - `normal` - Kiegyensúlyozott (alapértelmezett)
  - `strict` - Szigorú (kis hiányosságok is FAIL)
- `language` (opcionális) - Nyelv: `hu` (alapértelmezett) vagy `en`

**Validációs kritériumok:**
- Szerepkör definíció
- Feladat világossága
- Struktúra
- Specifikusság
- Kontextus
- Példák (ha kötelező)
- Output formátum (ha kötelező)
- Constraintek (ha kötelező)
- Hosszúság (ha van min/max)
- Tiltott kifejezések (ha van lista)

**Példa használat:**
```
Használd a validate_prompt toolt:
- prompt: "Írj nekem egy emailt"
- requirements: {
    "must_have_role": true,
    "must_have_examples": true,
    "must_have_output_format": true,
    "min_clarity_score": 7
  }
- strictness: normal
- language: hu
```

## Telepítés

### Előfeltételek

- Docker telepítve (https://www.docker.com/get-started)
- Claude Desktop telepítve

### 1. Projekt klónozása vagy letöltése

```bash
git clone <repository-url>
cd prompt-optimizer-mcp-local
```

### 2. Docker image build

```bash
docker build -t prompt-optimizer-mcp-local .
```

Vagy használd a docker-compose-t:

```bash
docker-compose build
```

### 3. Claude Desktop konfiguráció

Nyisd meg a Claude Desktop konfigurációs fájlt:

**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

Add hozzá a következő konfigurációt:

#### macOS/Linux konfiguráció:

```json
{
  "mcpServers": {
    "prompt-optimizer": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "prompt-optimizer-mcp-local"
      ]
    }
  }
}
```

#### Windows konfiguráció:

```json
{
  "mcpServers": {
    "prompt-optimizer": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "prompt-optimizer-mcp-local"
      ]
    }
  }
}
```

### 4. Claude Desktop újraindítása

Indítsd újra a Claude Desktop alkalmazást, hogy betöltse az új MCP szervert.

## Használat

### Példa 1: Prompt optimalizálás

Egyszerűen kérd Claude-ot:

```
Kérlek használd az optimize_prompt toolt hogy optimalizáld ezt a promptot:
"Segíts nekem egy emailt írni a főnökömnek"

Használj advanced szintet és magyar nyelvet.
```

Claude automatikusan meghívja a toolt a megadott paraméterekkel és optimalizálja a promptot.

### Példa 2: Haladó optimalizálás

```
Optimalizáld ezt a promptot expert szinten, GPT modellhez:
"Írj egy Python scriptet ami letölt adatokat egy API-ról"

Adj extra kontextust: "REST API, JSON formátum, error handling szükséges"
```

### Példa 3: Prompt elemzés

```
Elemezd ezt a promptot:
"Te egy tapasztalt Python fejlesztő vagy. Írj nekem egy függvényt ami rendez egy listát."

Magyar nyelven, javaslatokkal.
```

Claude meghívja az analyze_prompt toolt és részletes elemzést ad 5 dimenzióban.

### Példa 4: Angol nyelvű optimalizálás

```
Use the optimize_prompt tool with these parameters:
- raw_prompt: "Write me a blog post about AI"
- optimization_level: expert
- target_model: claude
- language: en
```

## Fejlesztés

### Projekt struktúra

```
prompt-optimizer-mcp-local/
├── Dockerfile              # Docker image definíció
├── docker-compose.yml      # Docker Compose konfiguráció
├── package.json            # Node.js függőségek
├── tsconfig.json           # TypeScript konfiguráció
├── README.md              # Ez a dokumentáció
└── src/
    ├── index.ts           # MCP szerver implementáció
    ├── tools/             # Tool implementációk
    │   ├── types.ts       # Típusdefiníciók
    │   ├── optimize-prompt.ts
    │   ├── analyze-prompt.ts
    │   └── index.ts
    ├── prompts/           # System promptok
    │   ├── optimizer.ts
    │   └── analyzer.ts
    ├── utils/             # Utility funkciók
    │   ├── validator.ts   # Input validáció
    │   ├── formatter.ts   # Output formázás
    │   └── logger.ts      # Logging
    └── config/            # Konfigurációk
        └── constants.ts   # Konstansok
```

### Helyi fejlesztés és tesztelés

1. Telepítsd a függőségeket:
```bash
npm install
```

2. Build TypeScript:
```bash
npm run build
```

3. Futtasd lokálisan:
```bash
npm start
```

### Új toolok hozzáadása

1. Hozz létre egy új fájlt `src/tools/your-tool.ts`:
```typescript
import { Logger } from "../utils/logger.js";

const logger = new Logger("YourTool");

export async function yourTool(input: YourInput): Promise<string> {
  logger.info("Generating your prompt");

  // Tool logika itt

  return fullPrompt;
}
```

2. Add hozzá a tool definíciót az `src/index.ts`-ben a `setupToolHandlers()` metódusban.

3. Build-eld újra:
```bash
npm run build
```

## Troubleshooting

### A szerver nem jelenik meg Claude Desktop-ban

1. Ellenőrizd, hogy helyesen konfiguráltad-e a `claude_desktop_config.json` fájlt
2. Indítsd újra Claude Desktop-ot
3. Nézd meg a Docker logokat: `docker logs <container-id>`

### Docker image build hiba

1. Ellenőrizd, hogy Docker fut-e: `docker ps`
2. Próbáld újraépíteni: `docker build --no-cache -t prompt-optimizer-mcp-local .`

### TypeScript fordítási hibák

1. Töröld a `node_modules` mappát: `rm -rf node_modules`
2. Töröld a `dist` mappát: `rm -rf dist`
3. Telepítsd újra: `npm install`
4. Build újra: `npm run build`

### Tool nem érhető el

1. Ellenőrizd a Docker konténer fut-e: `docker ps`
2. Nézd meg a szerver logokat Claude Desktop-ban
3. Próbáld újraindítani Claude Desktop-ot

### Validációs hibák

Ha validációs hibát kapsz, ellenőrizd:
- A kötelező paraméterek megadva vannak-e
- Az enum értékek helyesek-e (pl. `basic`, `advanced`, `expert`)
- A prompt nem üres és nem túl hosszú (max 50000 karakter)

## Technikai részletek

- **MCP SDK verzió:** 1.0.4
- **Node.js verzió:** 20
- **TypeScript verzió:** 5.6.3
- **Docker base image:** node:20-slim
- **Architektúra:** Tools-based (v2.0.0+)

## Változásnapló


### 2.1.0 (2025-10-27)
- **ÚJ TOOL**: `improve_prompt` - Prompt finomhangolás specifikus fejlesztési célokkal
- **ÚJ TOOL**: `validate_prompt` - Prompt minőség validáció részletes kritériumok szerint
- Fejlesztési célok támogatása (példák, specifikusság, constraintek, struktúra, stb.)
- Validációs követelmények testreszabhatósága
- Szigorúsági szint választás (lenient, normal, strict)
- 8 előre definiált fejlesztési stratégia az improverhez
- 10 validációs kritérium checklist
- Magyar és angol nyelv mindkét új toolnál
- Prompts mappában: improver.ts és validator.ts hozzáadva
### 2.0.0 (2025-10-26)
- **BREAKING**: Áttérés resources-ról tools-ra
- Új `optimize_prompt` tool paraméterekkel
- Új `analyze_prompt` tool
- Input validáció hozzáadva
- Típusbiztos TypeScript architektúra
- Strukturált projekt mappa felépítés
- Logger hozzáadva
- Konstansok kiszervezve

### 1.0.0
- Resources alapú működés
- 5 prompt sablon

## Licenc

MIT License

## Támogatás

Ha problémába ütközöl vagy kérdésed van, nyiss egy issue-t a GitHub repository-ban.

## Kapcsolódó linkek

- [Model Context Protocol dokumentáció](https://modelcontextprotocol.io/)
- [Claude Desktop](https://claude.ai/desktop)
- [Docker dokumentáció](https://docs.docker.com/)

---

**Készítette:** Prompt Optimizer MCP Local csapat
**Verzió:** 2.1.0
**Utolsó frissítés:** 2025-10-27
