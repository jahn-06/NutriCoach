"use client";

import { useState } from "react";
import TagInput from "@/components/ui/TagInput";
import OptionButton from "@/components/ui/OptionButton";
import { LoadingCard, ErrorCard, NutritionGrid } from "@/components/ui/StatusCards";
import { callAI, parseJSON } from "@/lib/ai";

const TYPE_OPTIONS = ["⚡ Rychlý (do 20 min)", "🧘 Jednoduchý", "💰 Levný"];
const DIET_OPTIONS = ["🥗 Zdravé", "💪 Vysokobílkovinné", "🌿 Bez lepku", "🥬 Vegetariánské", "🌱 Veganské", "🔥 Keto"];

interface Recipe {
  name: string;
  time: string;
  price: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  ingredients: string[];
  steps: string[];
  tip: string;
}

export default function RecipeTab() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [selectedType, setSelectedType] = useState(TYPE_OPTIONS[0]);
  const [selectedDiets, setSelectedDiets] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const toggleDiet = (opt: string) => {
    setSelectedDiets((prev) =>
      prev.includes(opt) ? prev.filter((d) => d !== opt) : [...prev, opt]
    );
  };

  const generate = async () => {
    if (ingredients.length === 0) {
      setError("Přidej alespoň jednu ingredienci.");
      return;
    }
    setError("");
    setLoading(true);
    setRecipe(null);

    const prompt = `Jsi nutriční poradce a kuchař. Vytvoř recept pro 2 osoby.

Dostupné ingredience: ${ingredients.join(", ")}
Typ receptu: ${selectedType}
Dieta/preference: ${selectedDiets.length ? selectedDiets.join(", ") : "bez omezení"}

Odpověz POUZE v JSON (bez markdown, bez backticks):
{
  "name": "Název receptu",
  "time": "X minut",
  "price": "cca X Kč",
  "calories": "XXX kcal",
  "protein": "XXg",
  "carbs": "XXg",
  "fat": "XXg",
  "ingredients": ["200g kuřecích prsou", "150g rýže"],
  "steps": ["Krok 1...", "Krok 2...", "Krok 3...", "Krok 4..."],
  "tip": "Krátký nutriční nebo kuchařský tip"
}`;

    try {
      const raw = await callAI(prompt);
      const data = parseJSON<Recipe>(raw);
      setRecipe(data);
    } catch {
      setError("Nepodařilo se vygenerovat recept. Zkus to znovu.");
    } finally {
      setLoading(false);
    }
  };

const InfoModal = () => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowInfo(false)}>
    <div className="bg-white rounded-2xl p-6 max-w-xl w-full shadow-xl" onClick={(e) => e.stopPropagation()}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-medium text-gray-900">Jak funguje generátor receptů?</h3>
        <button onClick={() => setShowInfo(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
      </div>
      <div className="space-y-3 text-base text-gray-600 leading-relaxed">
        <div className="flex gap-3">
          <span className="text-xl flex-shrink-0">1️⃣</span>
          <div><strong className="text-gray-800">Sbíráme tvoje vstupy</strong><br />
          Ingredience které zadáš, typ receptu (rychlý/levný/jednoduchý) a stravovací preference se převedou do strukturovaného textu.</div>
        </div>
        <div className="flex gap-3">
          <span className="text-xl flex-shrink-0">2️⃣</span>
          <div><strong className="text-gray-800">Sestavíme prompt pro AI</strong><br />
          Z tvých vstupů sestavíme přesný dotaz pro Claude AI – například: „Jsi nutriční poradce. Vytvoř recept pro 2 osoby z ingrediencí: kuřecí, brambory. Typ: rychlý. Dieta: vysokobílkovinné."</div>
        </div>
        <div className="flex gap-3">
          <span className="text-xl flex-shrink-0">3️⃣</span>
          <div><strong className="text-gray-800">AI vygeneruje recept</strong><br />
          Claude zpracuje dotaz a vrátí recept ve strukturovaném formátu JSON – název, ingredience, postup, čas přípravy, cenu a nutriční hodnoty.</div>
        </div>
        <div className="flex gap-3">
          <span className="text-xl flex-shrink-0">4️⃣</span>
          <div><strong className="text-gray-800">Zobrazíme výsledek</strong><br />
          JSON data přeložíme do přehledné vizuální karty kterou vidíš na obrazovce.</div>
        </div>
      </div>
      <div className="mt-4 bg-[#E1F5EE] rounded-xl px-4 py-3">
        <p className="text-base text-[#0F6E56]">💡 Každý výsledek je unikátní – AI nikdy nevrátí úplně stejný recept dvakrát, i pro stejné ingredience.</p>
      </div>
    </div>
  </div>
);


  return (


    
    <div className="space-y-5">


          {showInfo && <InfoModal />}

    <div className="flex justify-end">
      <button
        onClick={() => setShowInfo(true)}
        className="flex items-center gap-1.5 text-base text-gray-900 hover:text-[#1D9E75] transition-colors border border-gray-200 hover:border-[#1D9E75] rounded-full px-3 py-1"
      >
        <span className="border-current flex items-center justify-center font-full ">🔬</span>
        Jak to funguje?
      </button>
    </div>


      {/* Ingredients */}
      <div>
        <label className="block text-base font-medium text-gray-700 mb-2">
          🥩 Ingredience, které chceš použít
        </label>
        <TagInput
          tags={ingredients}
          onChange={setIngredients}
          placeholder="Napiš ingredienci a stiskni Enter..."
        />
        <p className="text-base text-gray-400 mt-1.5">
          Např. kuřecí, brambory, rajčata, rýže, hovězí...
        </p>
      </div>

      {/* Type */}
      <div>
        <label className="block text-base font-medium text-gray-700 mb-2">
          ⚡ Typ receptu
        </label>
        <div className="grid grid-cols-3 gap-2">
          {TYPE_OPTIONS.map((opt) => (
            <OptionButton
              key={opt}
              label={opt}
              selected={selectedType === opt}
              onClick={() => setSelectedType(opt)}
            />
          ))}
        </div>
      </div>

      {/* Diet */}
      <div>
        <label className="block text-base font-medium text-gray-700 mb-2">
          🥗 Stravovací preference
        </label>
        <div className="grid grid-cols-3 gap-2">
          {DIET_OPTIONS.map((opt) => (
            <OptionButton
              key={opt}
              label={opt}
              selected={selectedDiets.includes(opt)}
              onClick={() => toggleDiet(opt)}
            />
          ))}
        </div>
      </div>

      {error && <ErrorCard message={error} />}

      <button className="btn-primary" onClick={generate} disabled={loading}>
        ✨ Vygenerovat recept
      </button>

      {loading && <LoadingCard message="AI kuchař připravuje recept..." />}

      {recipe && (
        <div className="card mt-2">
          {/* Header */}
          <div className="border-b border-gray-100 pb-4 mb-4">
            <h2 className="text-xl font-medium text-gray-900">{recipe.name}</h2>
            <div className="flex gap-2 mt-2 flex-wrap">
              <span className="badge bg-blue-50 text-blue-700">⏱ {recipe.time}</span>
              <span className="badge bg-[#E1F5EE] text-[#0F6E56]">💰 {recipe.price}</span>
              <span className="badge bg-amber-50 text-amber-700">🔥 {recipe.calories}</span>
            </div>
          </div>

          {/* Nutrition */}
          <NutritionGrid
            items={[
              { label: "Kalorie", value: recipe.calories },
              { label: "Bílkoviny", value: recipe.protein },
              { label: "Sacharidy", value: recipe.carbs },
              { label: "Tuky", value: recipe.fat },
            ]}
          />

          <div className="h-px bg-gray-100 my-4" />

          {/* Ingredients */}
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
              Ingredience
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {recipe.ingredients.map((ing, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-base text-gray-700 bg-gray-50 rounded-lg px-3 py-2"
                >
                  <span className="text-[#1D9E75]">✓</span>
                  {ing}
                </div>
              ))}
            </div>
          </div>

          <div className="h-px bg-gray-100 my-4" />

          {/* Steps */}
          <div className="mb-4">
            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
              Postup
            </h3>
            <div className="space-y-3">
              {recipe.steps.map((step, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-6 h-6 rounded-full bg-[#E1F5EE] text-[#0F6E56] text-sm font-medium flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-base text-gray-700 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {recipe.tip && (
            <div className="bg-[#E1F5EE] rounded-xl px-4 py-3 mt-2">
              <p className="text-base text-[#0F6E56]">
                💡 <strong>Tip:</strong> {recipe.tip}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
