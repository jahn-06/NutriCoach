"use client";

import { useState } from "react";
import { LoadingCard, ErrorCard, NutritionGrid } from "@/components/ui/StatusCards";
import { callAI, parseJSON } from "@/lib/ai";

interface Analysis {
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  fiber: string;
  rating: string;
  positives: string[];
  improvements: string[];
  alternative_tip: string;
}

export default function AnalyzeTab() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Analysis | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const analyze = async () => {
    if (!input.trim()) {
      setError("Vlož recept nebo ingredience.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);

    const prompt = `Jsi nutriční expert. Analyzuj recept/ingredience a odhadni výživové hodnoty na 1 porci.

Recept/ingredience: ${input}

Odpověz POUZE v JSON (bez markdown):
{
  "calories": "XXX kcal",
  "protein": "XXg",
  "carbs": "XXg",
  "fat": "XXg",
  "fiber": "XXg",
  "rating": "X/10",
  "positives": ["pozitivum 1", "pozitivum 2"],
  "improvements": ["zlepšení 1", "zlepšení 2"],
  "alternative_tip": "krátká alternativa pro zdravější verzi"
}`;

    try {
      const raw = await callAI(prompt);
      const data = parseJSON<Analysis>(raw);
      setResult(data);
    } catch {
      setError("Analýza se nezdařila. Zkus to znovu.");
    } finally {
      setLoading(false);
    }
  };

const InfoModal = () => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowInfo(false)}>
    <div className="bg-white rounded-2xl p-6 max-w-2xl w-full shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-base font-medium text-gray-900">Jak funguje analýza receptu?</h3>
        <button onClick={() => setShowInfo(false)} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
      </div>

      <div className="space-y-5 text-base text-gray-600 leading-relaxed">

        {/* Co AI analyzuje */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">🔍 Co AI vlastně analyzuje?</h4>
          <p>Když vložíš recept nebo seznam ingrediencí, AI ho přečte jako text a rozloží na jednotlivé složky. Pro každou ingredienci odhadne nutriční hodnoty na základě znalostí z miliónů nutričních databází, vědeckých článků a kuchařských zdrojů se kterými byla trénována.</p>
          <div className="mt-3 bg-gray-50 rounded-xl p-4 space-y-2">
            {[
              { icon: "🥩", label: "200g kuřecích prsou", kcal: "220 kcal", b: "46g bílkovin", s: "0g sacharidů", t: "5g tuků" },
              { icon: "🍚", label: "150g vařené rýže", kcal: "195 kcal", b: "4g bílkovin", s: "43g sacharidů", t: "0g tuků" },
              { icon: "🫒", label: "1 lžíce olivového oleje", kcal: "119 kcal", b: "0g bílkovin", s: "0g sacharidů", t: "14g tuků" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-2 text-sm">
                <span>{row.icon}</span>
                <span className="flex-1 text-gray-700">{row.label}</span>
                <span className="text-amber-700 font-medium">{row.kcal}</span>
                <span className="text-blue-600">{row.b}</span>
              </div>
            ))}
            <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-medium text-gray-800">
              <span>Celkem (1 porce)</span>
              <span className="text-amber-700">~534 kcal</span>
            </div>
          </div>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Jak se počítají nutriční hodnoty */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">🧮 Jak se počítají nutriční hodnoty?</h4>
          <p className="mb-3">Každá potravina má svůj nutriční profil – kolik gramů bílkovin, sacharidů a tuků obsahuje na 100g. AI tato data zná a přepočítá je na množství které jsi zadal.</p>
          <div className="space-y-1">
            {[
              { macro: "🥩 Bílkoviny", kcal: "4 kcal / gram", role: "Stavební materiál svalů, enzymů a hormonů" },
              { macro: "🍞 Sacharidy", kcal: "4 kcal / gram", role: "Hlavní a nejrychlejší zdroj energie pro mozek a svaly" },
              { macro: "🧈 Tuky", kcal: "9 kcal / gram", role: "Hormony, vstřebávání vitamínů, dlouhodobá energie" },
              { macro: "🌾 Vláknina", kcal: "~2 kcal / gram", role: "Trávení, střevní mikrobiom, pocit sytosti" },
            ].map((row) => (
              <div key={row.macro} className="bg-gray-50 rounded-lg px-3 py-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-800">{row.macro}</span>
                  <span className="text-sm font-medium text-[#0F6E56]">{row.kcal}</span>
                </div>
                <div className="text-sm text-gray-500 mt-0.5">{row.role}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Hodnocení */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">⭐ Jak vzniká hodnocení receptu?</h4>
          <p className="mb-3">AI hodnotí recept na škále 1–10 podle několika kritérií zároveň:</p>
          <div className="space-y-2">
            {[
              { icon: "⚖️", title: "Vyváženost makronutrientů", text: "Ideální poměr je přibližně 30 % bílkoviny, 45 % sacharidy, 25 % tuky. Čím blíže tomuto poměru, tím vyšší skóre." },
              { icon: "🌈", title: "Pestrost ingrediencí", text: "Více různých surovin = více vitamínů a minerálů. Recept se třemi druhy zeleniny dostane vyšší hodnocení než recept jen s masem a rýží." },
              { icon: "🔬", title: "Kvalita živin", text: "AI rozlišuje mezi plnohodnotnými bílkovinami (kuřecí, vejce) a méně kvalitními, nebo mezi komplexními sacharidy (ovesné vločky) a jednoduchými (cukr)." },
              { icon: "🧂", title: "Rizikové faktory", text: "Vysoký obsah nasycených tuků, soli nebo cukru hodnocení snižuje. AI upozorní na konkrétní problém v sekci 'Lze zlepšit'. "}
            ].map((item) => (
              <div key={item.title} className="flex gap-3 items-start">
                <span className="text-lg flex-shrink-0">{item.icon}</span>
                <div>
                  <div className="text-sm font-medium text-gray-800">{item.title}</div>
                  <div className="text-sm text-gray-500 mt-0.5 leading-relaxed">{item.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Jak AI navrhuje alternativy */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">🥗 Jak AI navrhuje zdravější alternativy?</h4>
          <p className="mb-3">AI hledá konkrétní záměny které zlepší nutriční profil ale zachovají charakter jídla. Pracuje s několika strategiemi:</p>
          <div className="space-y-2">
            {[
              { from: "Bílá rýže", to: "Hnědá rýže nebo quinoa", why: "Více vlákniny a minerálů, pomalejší uvolňování energie" },
              { from: "Smetana", to: "Řecký jogurt", why: "Výrazně méně tuku, více bílkovin, stejná krémovost" },
              { from: "Smažení na oleji", to: "Pečení nebo vaření v páře", why: "Méně kalorií ze skrytých tuků" },
              { from: "Bílé pečivo", to: "Celozrnné pečivo", why: "Více vlákniny, vitamínů skupiny B a pomalejší trávení" },
            ].map((row) => (
              <div key={row.from} className="bg-gray-50 rounded-xl px-3 py-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400 line-through">{row.from}</span>
                  <span className="text-gray-400">→</span>
                  <span className="text-[#0F6E56] font-medium">{row.to}</span>
                </div>
                <div className="text-sm text-gray-500 mt-0.5">{row.why}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Přesnost */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">📊 Jak přesná analýza je?</h4>
          <p className="mb-3">Analýza je orientační z několika důvodů:</p>
          <div className="space-y-2">
            {[
              { icon: "🌱", text: "Nutriční hodnoty se liší podle odrůdy, původu a způsobu pěstování – rajče z pole má jiné hodnoty než rajče ze skleníku." },
              { icon: "🍳", text: "Tepelná úprava mění nutriční profil – vařením se ztrácí část vitamínů, smažením přibývají kalorie z oleje." },
              { icon: "⚖️", text: "\"Hrst brokolice\" nebo \"podle chuti\" jsou nepřesné míry – AI odhaduje průměrné množství." },
              { icon: "🧬", text: "Vstřebatelnost živin závisí na kombinaci potravin a individuálním trávení – dvě osoby zpracují stejné jídlo různě." },
            ].map((item) => (
              <div key={item.text} className="flex gap-3 items-start">
                <span className="flex-shrink-0">{item.icon}</span>
                <p className="text-sm text-gray-600">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="mt-5 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
        <p className="text-sm text-amber-800">⚠️ Analýza slouží pro orientaci a vzdělání. Pro přesné nutriční poradenství doporučujeme konzultaci s certifikovaným výživovým poradcem nebo dietologem.</p>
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
      <div>
        <label className="block text-base font-medium text-gray-700 mb-2">
          📋 Vlož recept nebo seznam ingrediencí
        </label>
        <textarea
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-800 bg-white resize-none focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/20 transition-all"
          rows={5}
          placeholder="Např: 200g kuřecích prsou, 150g rýže, 1 lžíce olivového oleje, hrst brokolice, 2 stroužky česneku..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </div>

      {error && <ErrorCard message={error} />}

      <button className="btn-primary" onClick={analyze} disabled={loading}>
        📊 Analyzovat výživové hodnoty
      </button>

      {loading && <LoadingCard message="Analyzuji výživové hodnoty..." />}

      {result && (
        <div className="card mt-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-gray-900">Výsledky analýzy</h2>
            <span className="badge bg-amber-50 text-amber-700 text-sm">
              ⭐ {result.rating}
            </span>
          </div>

          <NutritionGrid
            items={[
              { label: "Kalorie", value: result.calories },
              { label: "Bílkoviny", value: result.protein },
              { label: "Sacharidy", value: result.carbs },
              { label: "Tuky", value: result.fat },
            ]}
          />

          <div className="h-px bg-gray-100 my-4" />

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-2">
                Pozitiva
              </h3>
              {result.positives.map((p, i) => (
                <div key={i} className="text-base text-[#3B6D11] py-1 flex gap-1.5 items-start">
                  <span className="mt-0.5">✓</span>
                  {p}
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-2">
                Lze zlepšit
              </h3>
              {result.improvements.map((imp, i) => (
                <div key={i} className="text-base text-amber-700 py-1 flex gap-1.5 items-start">
                  <span className="mt-0.5">↑</span>
                  {imp}
                </div>
              ))}
            </div>
          </div>

          {result.alternative_tip && (
            <div className="bg-[#E1F5EE] rounded-xl px-4 py-3">
              <p className="text-sm text-[#0F6E56]">
                🥗 <strong>Zdravější alternativa:</strong> {result.alternative_tip}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
