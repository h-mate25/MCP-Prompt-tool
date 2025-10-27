# Prompt Optimizer MCP Local - Tools Implementációs Terv

## 1. JELENLEGI MŰKÖDÉS - RÉSZLETES ELEMZÉS

### 1.1 Architektúra

**Projekt típus:** MCP (Model Context Protocol) Server
**Fő cél:** Prompt optimalizálási sablonok szolgáltatása Claude Desktop számára
**Implementációs nyelv:** TypeScript
**SDK:** @modelcontextprotocol/sdk v1.0.4
**Transport:** stdio (standard input/output)
**Deployment:** Docker konténer

### 1.2 Jelenlegi Funkcionalitás

#### A. Resources-alapú Megközelítés

A jelenlegi implementáció **5 prompt sablont** biztosít **resources** formájában:

1. **Prompt Optimalizáló Sablon** (`prompt://templates/optimizer`)
   - Teljes körű optimalizálás
   - Részletes magyarázatokkal
   - Változtatások indoklásával

2. **Prompt Elemző Sablon** (`prompt://templates/analyzer`)
   - 5 kritérium szerinti értékelés (1-10 skála)
   - Erősségek és gyengeségek
   - Konkrét javaslatok

3. **Prompt Összehasonlító Sablon** (`prompt://templates/comparator`)
   - 2 prompt összehasonlítása
   - 6 szempontú értékelés
   - Győztes kiválasztása

4. **Gyors Prompt Optimalizáló** (`prompt://templates/basic-optimizer`)
   - Gyors, lényegretörő optimalizálás
   - Minimális magyarázat

5. **Szakértői Szintű Optimalizáló** (`prompt://templates/expert-optimizer`)
   - 3 alternatív verzió
   - Haladó technikák alkalmazása
   - Részletes használati útmutató

#### B. Működési Folyamat

```
┌─────────────────┐
│  Claude Desktop │
└────────┬────────┘
         │
         │ 1. List Resources Request
         ▼
┌─────────────────────────┐
│  MCP Server (Docker)    │
│  - ListResources()      │
│  - ReadResource(uri)    │
└────────┬────────────────┘
         │
         │ 2. Return Resource List
         │    (5 templates)
         ▼
┌─────────────────┐
│  Claude Desktop │
│  (User selects) │
└────────┬────────┘
         │
         │ 3. ReadResource Request
         ▼
┌─────────────────────────┐
│  MCP Server             │
│  Returns template text  │
└────────┬────────────────┘
         │
         │ 4. Template text
         │    (with placeholders)
         ▼
┌─────────────────────────┐
│  Claude Desktop         │
│  - Replaces {{vars}}    │
│  - Claude processes it  │
└─────────────────────────┘
```

#### C. Erősségek

✅ **Egyszerű**: Könnyen érthető és karbantartható
✅ **Nincs API hívás**: Minden lokálisan fut
✅ **Gyors**: Nincs hálózati késleltetés
✅ **Rugalmas**: Claude maga értelmezi a sablonokat
✅ **Magyar nyelvű**: Teljes magyar lokalizáció

#### D. Gyengeségek

❌ **Manuális használat**: A felhasználónak ki kell választania a resource-t
❌ **Nincs direkt interakció**: Claude nem "hívja meg" a funkciót
❌ **Korlátozott láthatóság**: Resources-ok kevésbé látszanak a UI-ban
❌ **Nincs strukturált kimenet**: Csak plain text válasz
❌ **Placeholder kezelés**: A felhasználónak kell megadnia az inputokat

---

## 2. TOOLS-ALAPÚ MEGKÖZELÍTÉS - TERVEZÉS

### 2.1 Mi az a Tool az MCP-ben?

A **Tool** az MCP SDK-ban egy **végrehajtható funkció**, amit Claude **automatikusan meghívhat** a beszélgetés során.

**Főbb különbségek a Resources-tól:**

| Szempont | Resources | Tools |
|----------|-----------|-------|
| **Aktiválás** | Felhasználó választja ki | Claude automatikusan hívja |
| **Input kezelés** | Placeholder-ek | Strukturált JSON schema |
| **Output** | Plain text sablon | Strukturált JSON válasz |
| **Láthatóság** | Resources panel | Tool hints, automatikus ajánlás |
| **Használat** | "Attach" gomb | "Használd a tool-t..." |

### 2.2 Tervezett Tools

#### Tool 1: `optimize_prompt`

**Leírás:** Egy nyers prompt optimalizálása professzionális AI promptá.

**Input Schema:**
```typescript
{
  type: "object",
  properties: {
    raw_prompt: {
      type: "string",
      description: "A nyers, optimalizálandó prompt"
    },
    optimization_level: {
      type: "string",
      enum: ["basic", "standard", "expert"],
      description: "Az optimalizálás mélysége (basic=gyors, standard=normál, expert=részletes)"
    },
    target_model: {
      type: "string",
      enum: ["claude", "gpt", "gemini", "general"],
      description: "Melyik AI modellhez optimalizáljuk (opcionális)",
      optional: true
    },
    include_examples: {
      type: "boolean",
      description: "Tartalmazzanak-e példákat az optimalizált promptban",
      optional: true
    }
  },
  required: ["raw_prompt", "optimization_level"]
}
```

**Output:**
```typescript
{
  optimized_prompt: string,      // Az optimalizált prompt
  changes: string[],             // Változtatások listája
  reasoning: string,             // Miért ezek a változtatások
  suggestions: string[],         // További javaslatok
  estimated_improvement: number  // Becsült javulás %-ban
}
```

**Példa használat:**
```
User: "Optimalizáld ezt: segíts nekem egy emailt írni"
Claude: *meghívja optimize_prompt tool-t*
Result: {
  optimized_prompt: "Te egy tapasztalt üzleti kommunikációs szakértő vagy...",
  changes: ["Szerepkör hozzáadása", "Kontextus specifikálása", ...],
  reasoning: "A változtatások növelik a prompt specifikusságát...",
  ...
}
```

---

#### Tool 2: `analyze_prompt`

**Leírás:** Egy prompt részletes elemzése 5 kritérium alapján.

**Input Schema:**
```typescript
{
  type: "object",
  properties: {
    prompt_to_analyze: {
      type: "string",
      description: "Az elemzendő prompt"
    },
    include_suggestions: {
      type: "boolean",
      description: "Tartalmazzanak-e javítási javaslatokat",
      default: true
    }
  },
  required: ["prompt_to_analyze"]
}
```

**Output:**
```typescript
{
  scores: {
    clarity: number,           // 1-10
    context: number,           // 1-10
    structure: number,         // 1-10
    specificity: number,       // 1-10
    effectiveness: number      // 1-10
  },
  overall_score: number,       // Átlag
  strengths: string[],         // 3-5 erősség
  weaknesses: string[],        // 3-5 gyengeség
  suggestions?: string[]       // Opcionális javaslatok
}
```

---

#### Tool 3: `compare_prompts`

**Leírás:** Két prompt összehasonlítása és a jobb kiválasztása.

**Input Schema:**
```typescript
{
  type: "object",
  properties: {
    prompt_a: {
      type: "string",
      description: "Az első prompt"
    },
    prompt_b: {
      type: "string",
      description: "A második prompt"
    },
    comparison_criteria: {
      type: "array",
      items: {
        type: "string",
        enum: ["clarity", "context", "structure", "specificity", "effectiveness", "usability"]
      },
      description: "Mely kritériumok alapján hasonlítsuk össze",
      optional: true
    }
  },
  required: ["prompt_a", "prompt_b"]
}
```

**Output:**
```typescript
{
  winner: "A" | "B" | "TIE",
  comparison: {
    [criterion: string]: {
      score_a: number,
      score_b: number,
      winner: "A" | "B" | "TIE",
      reasoning: string
    }
  },
  summary: string,
  improvements_for_loser: string[]
}
```

---

#### Tool 4: `extract_prompt_intent`

**Leírás:** Egy prompt mögöttes szándékának és céljának megértése.

**Input Schema:**
```typescript
{
  type: "object",
  properties: {
    prompt: {
      type: "string",
      description: "A vizsgálandó prompt"
    }
  },
  required: ["prompt"]
}
```

**Output:**
```typescript
{
  primary_intent: string,           // Fő cél
  secondary_intents: string[],      // Másodlagos célok
  target_audience: string,          // Célközönség
  expected_output_type: string,     // Várt kimenet típusa
  complexity_level: "simple" | "moderate" | "complex",
  suggested_improvements: string[]
}
```

---

#### Tool 5: `generate_prompt_variations`

**Leírás:** Több alternatív verzió generálása egy promptból.

**Input Schema:**
```typescript
{
  type: "object",
  properties: {
    base_prompt: {
      type: "string",
      description: "Az alap prompt"
    },
    variation_count: {
      type: "number",
      description: "Hány variációt generáljon (1-5)",
      minimum: 1,
      maximum: 5,
      default: 3
    },
    variation_types: {
      type: "array",
      items: {
        type: "string",
        enum: ["formal", "casual", "technical", "creative", "concise", "detailed"]
      },
      description: "Milyen típusú variációkat generáljon"
    }
  },
  required: ["base_prompt"]
}
```

**Output:**
```typescript
{
  variations: Array<{
    version: number,
    type: string,
    prompt: string,
    description: string,
    best_use_case: string
  }>
}
```

---

### 2.3 Implementációs Stratégia

#### Fázis 1: Alapvető Tools (MVP)
- `optimize_prompt` - basic level
- `analyze_prompt` - teljes funkcionalitás

#### Fázis 2: Kiterjesztett Tools
- `compare_prompts`
- `optimize_prompt` - standard és expert levels

#### Fázis 3: Haladó Funkciók
- `extract_prompt_intent`
- `generate_prompt_variations`

---

## 3. KÓDSTRUKTÚRA TERV

### 3.1 Fájl Struktúra

```
src/
├── index.ts                    # Main server
├── tools/
│   ├── optimizePrompt.ts      # Tool 1
│   ├── analyzePrompt.ts       # Tool 2
│   ├── comparePrompts.ts      # Tool 3
│   ├── extractIntent.ts       # Tool 4
│   └── generateVariations.ts  # Tool 5
├── schemas/
│   ├── toolSchemas.ts         # Input/output schemas
│   └── types.ts               # TypeScript types
└── utils/
    ├── promptAnalyzer.ts      # Elemzési logika
    └── helpers.ts             # Segédfüggvények
```

### 3.2 Tool Implementációs Sablon

```typescript
import { CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

export const optimizePromptTool = {
  name: "optimize_prompt",
  description: "Optimalizál egy nyers promptot professzionális AI promptá",
  inputSchema: {
    type: "object",
    properties: {
      raw_prompt: {
        type: "string",
        description: "A nyers, optimalizálandó prompt"
      },
      optimization_level: {
        type: "string",
        enum: ["basic", "standard", "expert"],
        description: "Az optimalizálás mélysége"
      }
    },
    required: ["raw_prompt", "optimization_level"]
  }
};

export async function handleOptimizePrompt(args: any) {
  const { raw_prompt, optimization_level } = args;

  // Implementációs logika
  // ...

  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        optimized_prompt: "...",
        changes: ["..."],
        reasoning: "...",
        suggestions: ["..."],
        estimated_improvement: 75
      }, null, 2)
    }]
  };
}
```

---

## 4. IMPLEMENTÁCIÓS LÉPÉSEK

### Lépés 1: Tool Schemas Létrehozása
- Minden tool JSON schema definiálása
- TypeScript típusok generálása
- Validációs logika

### Lépés 2: Tool Handler-ek Implementálása
- Kezdve az `optimize_prompt`-tal (basic)
- Majd `analyze_prompt`
- Unit tesztek írása

### Lépés 3: Server Integráció
- `ListToolsRequestSchema` handler frissítése
- `CallToolRequestSchema` handler implementálása
- Tool routing logika

### Lépés 4: Tesztelés
- Lokális tesztelés `npm start`-tal
- Docker build és teszt
- Claude Desktop integráció teszt

### Lépés 5: Dokumentáció
- README frissítése
- Tool használati példák
- Troubleshooting guide

---

## 5. MIGRÁCIÓS STRATÉGIA

### Opció A: Teljes Átállás Tools-ra
**Előnyök:**
- Egyszerűbb kódbázis
- Jobb UX Claude Desktop-ban
- Automatikus tool használat

**Hátrányok:**
- Megszűnnek a resources-ok
- Régi felhasználók átállása nehéz

### Opció B: Hibrid Megközelítés (AJÁNLOTT)
**Előnyök:**
- ✅ Resources megmaradnak (backward compatibility)
- ✅ Tools-ok új funkcionalitást adnak
- ✅ Fokozatos migráció lehetséges

**Implementáció:**
```typescript
const server = new Server({
  name: "prompt-optimizer-mcp-local",
  version: "2.0.0"
}, {
  capabilities: {
    resources: {},  // Megtartjuk
    tools: {},      // Új!
    prompts: {}
  }
});
```

---

## 6. ELŐNYÖK ÉS HÁTRÁNYOK

### Tools Használatának Előnyei

✅ **Automatikus felfedezés**: Claude látja és ajánlja a tools-okat
✅ **Strukturált input/output**: JSON schema validáció
✅ **Jobb UX**: "Használd az optimize_prompt tool-t" természetes
✅ **Láthatóság**: Tools jobban látszanak a UI-ban
✅ **Típusbiztonság**: TypeScript típusok az input/output-hoz
✅ **Funkciógazdagabb**: Komplexebb logika implementálható

### Potenciális Hátrányok

❌ **Komplexebb kód**: Több boilerplate kód szükséges
❌ **Hosszabb fejlesztési idő**: Tool implementáció idő igényesebb
❌ **Debugolás nehezebb**: Strukturált tool hívások debug-olása bonyolultabb
❌ **Nagyobb image méret**: Több kód → nagyobb Docker image

---

## 7. KÖVETKEZŐ LÉPÉSEK

1. ✅ **Ez a dokumentum elkészült**
2. ⏳ **Döntés**: Melyik tools-okat implementáljuk először?
3. ⏳ **Prototípus**: `optimize_prompt` basic verzió
4. ⏳ **Teszt**: Lokális futtatás és Claude Desktop teszt
5. ⏳ **Iteráció**: Finomhangolás a visszajelzések alapján

---

## 8. KÉRDÉSEK ELDÖNTÉSHEZ

1. **Melyik 2-3 tool legyen prioritás?**
   - Javaslat: `optimize_prompt` (basic + standard), `analyze_prompt`

2. **Megtartjuk a resources-okat?**
   - Javaslat: IGEN (hibrid megközelítés)

3. **Milyen mély legyen az optimalizálási logika?**
   - Javaslat: Kezdjük egyszerűen, majd bővítsük

4. **Magyar vagy angol tool nevek és leírások?**
   - Javaslat: Tool nevek angolul (MCP szabvány), leírások magyarul

5. **Legyen verziókezelés?**
   - Javaslat: 2.0.0 verzió a tools bevezetésével

---

**Dokumentum készítése:** 2025-10-25
**Verzió:** 1.0
**Státusz:** Tervezési fázis
**Következő lépés:** Implementáció megkezdése
