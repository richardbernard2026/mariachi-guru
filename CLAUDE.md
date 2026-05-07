# CLAUDE.md — El Maestro

## Project Overview
El Maestro is a mobile-first mariachi education app built with React Native + Expo.
It serves high school/college students, recreational players, and ensemble groups.
Warm and approachable on the surface, serious music education under the hood.
Primary testing via Expo Go (no Apple Developer account yet).

---

## Tech Stack (Locked — Do Not Change Without Asking)
- **Framework:** React Native with Expo SDK 51, TypeScript
- **Navigation:** Expo Router (file-based)
- **UI/Animations:** react-native-pager-view (flip/handbook), react-native-reanimated
- **Audio:** expo-av (playback + mic input)
- **Sensors:** expo-sensors (accelerometer for Mánico feature)
- **Pitch Detection:** pitchy (npm, local — no backend)
- **Auth & Storage:** Supabase (Phase 3 only — do NOT add in Phase 1 or 2)
- **Local Storage:** AsyncStorage (progress, settings)
- **Styling:** NativeWind (Tailwind for React Native)
- **Backend:** None in Phase 1 or 2. Supabase added in Phase 3 only.

---

## Project Structure
```
/el-maestro/
  /app/                        ← Expo Router screens
    /(auth)/
      welcome.tsx              ← Guest landing, triple-tap dev bypass
      login.tsx
      signup.tsx               ← Role selection: Student / Teacher / Personal
    /(tabs)/
      index.tsx                ← Home / dashboard
      handbook.tsx             ← Main flip handbook
      progress.tsx             ← AI progress view
      gig.tsx                  ← Gig Ledger (Director only)
      settings.tsx
  /components/
    FlipBook.tsx               ← react-native-pager-view wrapper
    PageTemplate.tsx           ← Universal page renderer (reads JSON)
    StrumsDisplay.tsx          ← Arrow/icon strum pattern renderer
    StaffSnippet.tsx           ← Staff notation image display (violin/trumpet)
    TechniqueCard.tsx          ← Technique description card
    PatternPlayer.tsx          ← Audio reference playback
    PitchAnalyzer.tsx          ← Mic input + pitchy analysis
    ManicoSensor.tsx           ← Accelerometer strumming detector
    InfoButton.tsx             ← Spanish term → English explanation overlay
    ProgressBadge.tsx          ← Per-style mastery indicator
  /data/
    guitarron.json
    vihuela.json
    guitar.json
    violin.json
    trumpet.json
    styles.json                ← Shared style metadata (8 mariachi styles)
  /assets/
    /audio/                    ← Reference pattern audio clips
    /diagrams/                 ← SVG strum pattern diagrams
    /notation/                 ← Staff notation image snippets
  /hooks/
    useAIProgress.ts           ← Progress detection logic
    useDevBypass.ts            ← Triple-tap dev mode
    useMonetization.ts         ← Feature gate logic (toggled OFF)
  /lib/
    featureFlags.ts            ← All monetization/paywall flags (all false in Phase 1+2)
    terminology.ts             ← Spanish term → English explanation map
  CLAUDE.md                    ← This file
```

---

## JSON Page Schema

Every handbook page is one JSON object. The PageTemplate component reads this.

### Guitarrón / Vihuela / Guitar Page
```json
{
  "id": "guitarron-ranchera-g",
  "instrument": "guitarron",
  "style": "ranchera",
  "key": "G",
  "title": "Ranchera en Sol",
  "time_signature": "3/4",
  "strum_pattern": {
    "type": "icon_arrows",
    "beats": ["baja-fuerte", "arriba", "arriba"],
    "variant_label": "Contratiempo",
    "variant_beats": ["baja-fuerte", "baja-fuerte", "baja-fuerte"]
  },
  "tools": ["pattern_player", "rhythm_analysis"],
  "difficulty": "beginner",
  "status": "confirmed",
  "spanish_terms": ["contratiempo", "rasgueo"],
  "notes": ""
}
```

### Violin / Trumpet Page
```json
{
  "id": "violin-ranchera",
  "instrument": "violin",
  "style": "ranchera",
  "title": "Ranchera — Violín",
  "time_signature": "3/4",
  "role": "lead",
  "technique_cards": ["ornaments", "mordents", "slides"],
  "staff_notation_image": "violin_ranchera_phrase1.png",
  "tools": ["pattern_player", "pitch_analysis"],
  "difficulty": "intermediate",
  "status": "confirmed",
  "spanish_terms": ["adorno", "jalado"],
  "notes": ""
}
```

### Status Values
- `"confirmed"` — content is locked and ready to render
- `"needs_source"` — renders a "Contenido próximamente" placeholder page
- `"crowdsourced"` — community-submitted, flagged with a badge

---

## The Eight Mariachi Styles
Handle all eight in data and routing, even if some pages start as `needs_source`:
1. `ranchera`
2. `polka`
3. `bolero`
4. `son_jalisciense`
5. `huapango`
6. `jarabe`
7. `jarocho`
8. `lenta`

---

## User Roles
Three roles, set at signup and stored in AsyncStorage (Phase 1/2) or Supabase (Phase 3):
- `student` — handbook, progress tracking, practice tools
- `director` — everything + Director Dashboard + Gig Ledger push
- `personal` — handbook + practice tools, no ensemble features

### Guest Mode
- Browse is allowed but limited to 2 pages per instrument
- Show a soft prompt every 3rd navigation: "Crea tu cuenta para guardar tu progreso"
- No pitch analysis, no sensor features, no progress tracking

### Developer Bypass
- Triple-tap the El Maestro logo on the welcome screen
- Activates full app access with no auth, role set to `director`
- Implemented in `useDevBypass.ts`
- Never shown in production UI

---

## Monetization (Structure Built, All Flags OFF)
- All paywall logic lives in `featureFlags.ts`
- Every flag is `false` in Phase 1 and Phase 2
- Do NOT prompt users to pay, do NOT show pricing UI yet
- Premium features to gate when activated:
  - Live play-along with error detection
  - Advanced AI progress reports
  - Full style library beyond basic 3 styles
- School licensing tier: separate flag, Phase 3+

```typescript
// lib/featureFlags.ts
export const FEATURE_FLAGS = {
  paywallActive: false,
  premiumPlayAlong: false,
  advancedProgressReports: false,
  schoolLicensing: false,
}
```

---

## Strum Pattern Visual System
For guitarrón, vihuela, guitar — NO text syllables. Use icon/arrow visuals only:
- `baja-fuerte` → bold down arrow icon (strong beat)
- `baja-suave` → thin down arrow icon (soft beat)
- `arriba` → up arrow icon
- `apagón` → mute icon (hand icon with X)
- `rasgueo` → fan of arrows icon

StrumsDisplay.tsx reads the `beats` array and renders the icon sequence.
Each icon is tappable — tap to hear just that single beat's sound.

---

## Spanish Terminology System
All UI labels use Spanish mariachi terms.
Every Spanish term has an entry in `lib/terminology.ts`:
```typescript
export const TERMS: Record<string, string> = {
  "contratiempo": "Off-beat rhythm — the accent lands between the main beats",
  "apagón": "Mute stroke — dampen the strings immediately after strumming",
  "rasgueo": "Flamenco-style fan strum using individual fingers in sequence",
  "mánico": "The strumming technique and arm motion of the vihuela player",
  // ... etc
}
```
InfoButton.tsx taps this map and shows a bottom sheet overlay.

---

## AI Progress Tracking
Lives in `useAIProgress.ts`. Logic rules:
- Track: pitch accuracy per session, exercise completion rate, styles practiced, days active
- DO NOT ask the user their level — infer it from performance data
- Level thresholds: Principiante → Intermedio → Avanzado
- Per-style mastery shown as a visual badge on each handbook tab
- Data stored locally in AsyncStorage in Phase 1/2
- Syncs to Supabase in Phase 3

---

## Phase Boundaries — STRICT

### Phase 1 (Current) — Build This Now
- [ ] Expo project scaffold with Expo Router
- [ ] Five instrument tabs (guitarrón, vihuela, guitar, violin, trumpet)
- [ ] FlipBook + PageTemplate components
- [ ] StrumsDisplay with arrow/icon system
- [ ] Guitarrón pages: Ranchera, Polka, Bolero (confirmed content)
- [ ] Vihuela pages: Ranchera, Polka, Bolero (confirmed content)
- [ ] PatternPlayer (audio playback)
- [ ] InfoButton + terminology system
- [ ] Welcome screen with guest mode + triple-tap dev bypass
- [ ] Signup screen with three role options (local only, no Supabase)
- [ ] featureFlags.ts (all false)
- [ ] Expo Go ready — scan QR, app runs on iPhone

### Phase 2 — Do Not Build Yet
- Pitch analysis (violin/trumpet)
- Mánico accelerometer sensor
- All 8 styles across all 5 instruments
- AI progress tracking
- Staff notation snippets + technique cards
- Vocal phrase analysis (Groq)

### Phase 3 — Do Not Build Yet
- Supabase auth + database
- Director Dashboard (web app, separate repo)
- Gig Ledger with push announcements
- School licensing structure

---

## Rules for Claude Code
1. **One phase at a time.** Do not scaffold Phase 2 or 3 features.
2. **No unrequested refactors.** Change only what is explicitly asked.
3. **Full absolute paths** in all terminal commands.
4. **Confirm before installing** any package not listed in this file.
5. **featureFlags.ts is the gate** — never render paywall UI while all flags are false.
6. **status: "needs_source"** pages render a placeholder, never crash.
7. **TypeScript strict mode** — no `any` types without a comment explaining why.
8. **Ask before adding** any new JSON fields not in the schema above.