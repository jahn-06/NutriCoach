# 🌿 NutriCoach – AI asistent pro zdravé stravování

Portfolio projekt demonstrující integraci AI (Claude) do webové aplikace.

## Funkce
- **Recept na míru** – zadáš ingredience + preference, AI vygeneruje recept s nutričními hodnotami
- **Týdenní jídelníček** – plán podle cíle, kalorií a alergií
- **Analýza receptu** – výživové hodnoty + tipy na zlepšení

## Rychlý start

### 1. Nainstaluj závislosti
```bash
npm install
```

### 2. Nastav API klíč
Zkopíruj `.env.example` jako `.env.local` a doplň klíč:
```bash
cp .env.example .env.local
```

Pak otevři `.env.local` a vlož svůj Anthropic API klíč.
Klíč získáš zdarma na: https://console.anthropic.com/

### 3. Spusť vývojový server
```bash
npm run dev
```

Aplikace běží na: **http://localhost:3000**

## Build pro produkci
```bash
npm run build
npm start
```

## Deployment na Vercel (doporučeno)
1. Pushni projekt na GitHub
2. Jdi na https://vercel.com a importuj repozitář
3. V nastavení projektu přidej environment variable: `ANTHROPIC_API_KEY`
4. Deploy! 🚀

## Struktura projektu
```
nutricoach/
├── app/
│   ├── api/ai/route.ts     # API route – volá Anthropic (API klíč je bezpečně na serveru)
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── NutriCoachApp.tsx   # Hlavní komponenta s taby
│   ├── tabs/
│   │   ├── RecipeTab.tsx
│   │   ├── MealPlanTab.tsx
│   │   └── AnalyzeTab.tsx
│   └── ui/
│       ├── TagInput.tsx
│       ├── OptionButton.tsx
│       └── StatusCards.tsx
├── lib/
│   └── ai.ts               # Helper pro volání AI API
└── .env.example
```

## Tech stack
- **Next.js 14** – App Router
- **TypeScript**
- **Tailwind CSS**
- **Anthropic SDK** – Claude AI

## Bezpečnost
API klíč je vždy na serveru (v `/app/api/ai/route.ts`), nikdy se neposílá do prohlížeče.
