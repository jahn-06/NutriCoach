"use client";
import { useState } from "react";
import TagInput from "@/components/ui/TagInput";
import OptionButton from "@/components/ui/OptionButton";
import { LoadingCard, ErrorCard } from "@/components/ui/StatusCards";
import { callAI, parseJSON } from "@/lib/ai";
const GOAL_OPTIONS = ["📉 Zhubnout", "📈 Nabrat svaly", "⚖️ Udržet váhu"];
const ACTIVITY_OPTIONS = [
{ label: "🛋️ Minimální", desc: "Sedavé zaměstnání, žádný sport", factor: 1.2 },
{ label: "🚶 Mírná", desc: "Sport 1–3x týdně", factor: 1.375 },
{ label: "🏃 Střední", desc: "Sport 3–5x týdně", factor: 1.55 },
{ label: "💪 Vysoká", desc: "Intenzivní sport 6–7x týdně", factor: 1.725 },
];
interface DayPlan {
day: string;
snidane: string;
obed: string;
vecere: string;
svacina: string;
kcal: number;
}
interface MealPlan {
days: DayPlan[];
tip: string;
}
function calculateCalories(
gender: "male" | "female",
age: number,
heightCm: number,
weightKg: number,
activityFactor: number,
goal: string
): number {
let bmr: number;
if (gender === "male") {
bmr = 88.36 + 13.4 * weightKg + 4.8 * heightCm - 5.7 * age;
} else {
bmr = 447.6 + 9.2 * weightKg + 3.1 * heightCm - 4.3 * age;
}
let tdee = Math.round(bmr * activityFactor);
if (goal.includes("Zhubnout")) tdee -= 400;
if (goal.includes("Nabrat")) tdee += 300;
return tdee;
}
export default function MealPlanTab() {
const [goal, setGoal] = useState(GOAL_OPTIONS[0]);
const [gender, setGender] = useState<"male" | "female">("male");
const [age, setAge] = useState("");
const [height, setHeight] = useState("");
const [weight, setWeight] = useState("");
const [activity, setActivity] = useState(ACTIVITY_OPTIONS[1]);
const [allergies, setAllergies] = useState<string[]>([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [plan, setPlan] = useState<MealPlan | null>(null);
const [calculatedKcal, setCalculatedKcal] = useState<number | null>(null);
const [showInfo, setShowInfo] = useState(false);
const getCalories = () => {
const a = parseInt(age);
const h = parseInt(height);
const w = parseInt(weight);
if (!a || !h || !w || a < 10 || a > 100 || h < 100 || h > 250 || w < 30 || w > 300) return null;
return calculateCalories(gender, a, h, w, activity.factor, goal);
};
const kcal = getCalories();
const generate = async () => {
if (!kcal) {
setError("Vyplň prosím věk, výšku a váhu správně.");
return;
}
setError("");
setLoading(true);
setPlan(null);
setCalculatedKcal(kcal);
const prompt = `Jsi nutriční poradce. Vytvoř stručný 3denní jídelníček.
Cíl: ${goal}
Denní příjem kalorií: ${kcal} kcal
Alergie: ${allergies.length ? allergies.join(", ") : "žádné"}
Odpověz POUZE v JSON (bez markdown):
{
"days": [
{
"day": "Pondělí",
"snidane": "název jídla",
"obed": "název jídla",
"vecere": "název jídla",
"svacina": "název jídla",
"kcal": ${kcal}
}
],
"tip": "krátký tip pro daný cíl"
}`;
try {
  const raw = await callAI(prompt);
  const data = parseJSON<MealPlan>(raw);
  setPlan(data);
} catch {
  setError("Nepodařilo se sestavit jídelníček. Zkus to znovu.");
} finally {
  setLoading(false);
}
};

//informace o tool
const InfoModal = () => (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setShowInfo(false)}>
    <div className="bg-white rounded-2xl p-6 max-w-4xl w-full shadow-xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-lg font-medium text-gray-900">Jak funguje sestavení jídelníčku?</h3>
        <button onClick={() => setShowInfo(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
      </div>

      <div className="space-y-5 text-base text-gray-600 leading-relaxed">

        {/* Co je kalorie */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">🔥 Co je to kalorie?</h4>
          <p>Kalorie je jednotka energie. Konkrétně 1 kcal je množství energie potřebné k ohřátí 1 litru vody o 1 °C. Tělo tuto energii získává ze třech zdrojů:</p>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2">
              <span>🥩 Bílkoviny</span><span className="font-medium text-gray-800">4 kcal / gram</span>
            </div>
            <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2">
              <span>🍞 Sacharidy</span><span className="font-medium text-gray-800">4 kcal / gram</span>
            </div>
            <div className="flex justify-between bg-gray-50 rounded-lg px-3 py-2">
              <span>🧈 Tuky</span><span className="font-medium text-gray-800">9 kcal / gram</span>
            </div>
          </div>
          <p className="mt-2 text-base text-gray-500">Pokud přijmeš víc energie než spálíš, tělo ji ukládá jako tuk. Pokud méně, tělo sahá do zásob.</p>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Harris-Benedict */}
{/* Harris-Benedict */}
<div>
  <h4 className="text-lg font-medium text-gray-900 mb-2">🧮 Harris-Benedict rovnice (BMR)</h4>
  <p className="mb-2">Nejprve vypočítáme tvůj <strong className="text-gray-800">BMR (Bazální metabolický výdej)</strong> – kolik kalorií tvoje tělo spálí v absolutním klidu, jen aby přežilo (dýchání, srdce, mozek).</p>

  <div className="bg-gray-50 rounded-xl p-3 mb-2">
    <div className="text-base font-medium text-gray-500 mb-1">👨 Muž:</div>
    <div className="font-mono text-base text-gray-800">BMR = 88,36 + (13,4 × váha kg) + (4,8 × výška cm) − (5,7 × věk)</div>
  </div>
  <div className="bg-gray-50 rounded-xl p-3">
    <div className="text-base font-medium text-gray-500 mb-1">👩 Žena:</div>
    <div className="font-mono text-base text-gray-800">BMR = 447,6 + (9,2 × váha kg) + (3,1 × výška cm) − (4,3 × věk)</div>
  </div>

  <p className="mt-2 text-base text-gray-500">Příklad: Muž, 30 let, 75 kg, 180 cm → BMR = 88,36 + 1005 + 864 − 171 = <strong>1 786 kcal</strong></p>

  {/* Odkud pochází konstanty */}
  <div className="mt-4 border border-gray-200 rounded-xl p-4 space-y-3">
    <h5 className="text-lg font-medium text-gray-900">🔬 Odkud pochází ta čísla?</h5>
    <p>Konstanty jako 88,36 nebo 13,4 nejsou vymyšlené – jsou to <strong className="text-gray-800">empirické hodnoty</strong> odvozené ze skutečných měření na lidech.</p>
    <p>V roce <strong className="text-gray-800">1919</strong> provedli James Arthur Harris a Francis Gano Benedict rozsáhlou studii. Měřili skutečný energetický výdej stovek lidí pomocí <strong className="text-gray-800">kalorimetrie</strong> – sledovali kolik tepla tělo produkuje a kolik kyslíku spotřebuje. Z naměřených dat pak pomocí <strong className="text-gray-800">lineární regrese</strong> (statistická metoda) odvodili rovnici která nejlépe popisuje vztah mezi váhou, výškou, věkem a skutečným výdejem.</p>

    <div className="space-y-1">
      {[
        { k: "88,36", v: "Základní offset pro muže – biologické rozdíly mezi pohlavími" },
        { k: "13,4 × váha", v: "Těžší tělo má více buněk a svalů, které spotřebují více energie" },
        { k: "4,8 × výška", v: "Větší tělo = více orgánů a tkání = vyšší výdej" },
        { k: "−5,7 × věk", v: "Metabolismus se s věkem přirozeně zpomaluje" },
      ].map((row) => (
        <div key={row.k} className="flex gap-3 bg-gray-50 rounded-lg px-3 py-2">
          <span className="font-mono text-base font-medium text-[#0F6E56] flex-shrink-0 min-w-[120px]">{row.k}</span>
          <span className="text-base text-gray-600">{row.v}</span>
        </div>
      ))}
    </div>

    <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
      <p className="text-base text-amber-800">📅 Původní rovnice z roku 1919 byla revidována v <strong>1984</strong> (Roza & Shizgal) a znovu v <strong>1990</strong> (Mifflin-St Jeor), protože průměrná tělesná kompozice lidí se za 70 let změnila. Dnes je Mifflin-St Jeor považována za přesnější, ale rozdíl je typicky jen 50–100 kcal.</p>
    </div>
  </div>
</div>
        <div className="h-px bg-gray-100" />

        {/* Aktivita - TDEE */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">🏃 Faktor aktivity (TDEE)</h4>
          <p className="mb-2">BMR je jen základ. Reálný výdej energie závisí na pohybu – to je <strong className="text-gray-800">TDEE (Total Daily Energy Expenditure)</strong>.</p>
          <div className="space-y-1">
            {[
              { label: "🛋️ Minimální", factor: "× 1,2", result: "~2 143 kcal" },
              { label: "🚶 Mírná aktivita", factor: "× 1,375", result: "~2 456 kcal" },
              { label: "🏃 Střední aktivita", factor: "× 1,55", result: "~2 768 kcal" },
              { label: "💪 Vysoká aktivita", factor: "× 1,725", result: "~3 081 kcal" },
            ].map((row) => (
              <div key={row.label} className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2">
                <span>{row.label}</span>
                <div className="text-right">
                  <span className="text-base text-gray-400 mr-2">{row.factor}</span>
                  <span className="font-medium text-gray-800 text-base">{row.result}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-base text-gray-500">Výsledky jsou pro příklad výše (muž, BMR 1 786 kcal).</p>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Deficit a surplus */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">⚖️ Kalorický deficit a surplus</h4>
          <div className="space-y-2">
            <div className="border border-red-100 bg-red-50 rounded-xl px-4 py-3">
              <div className="font-medium text-red-800 mb-1">📉 Zhubnout → deficit −400 kcal</div>
              <p className="text-base text-red-700">Přijímáš méně než spálíš. Tělo doplňuje energii z tukových zásob. Deficit 400 kcal/den = přibližně 0,3–0,5 kg týdně. Větší deficit není lepší – tělo začne spalovat svaly.</p>
            </div>
            <div className="border border-blue-100 bg-blue-50 rounded-xl px-4 py-3">
              <div className="font-medium text-blue-800 mb-1">📈 Nabrat svaly → surplus +300 kcal</div>
              <p className="text-base text-blue-700">Přijímáš více než spálíš. Tělo má dostatek energie pro budování svalové hmoty. Surplus 300 kcal/den je mírný – minimalizuje nárůst tuku.</p>
            </div>
            <div className="border border-green-100 bg-[#E1F5EE] rounded-xl px-4 py-3">
              <div className="font-medium text-[#085041] mb-1">⚖️ Udržet váhu → TDEE beze změny</div>
              <p className="text-base text-[#0F6E56]">Příjem = výdej. Váha zůstává stabilní.</p>
            </div>
          </div>
        </div>

        <div className="h-px bg-gray-100" />

        {/* Co dělá AI */}
        <div>
          <h4 className="text-base font-medium text-gray-900 mb-2">🤖 Co s tím dělá AI?</h4>
          <div className="space-y-3">
            {[
              { icon: "1️⃣", title: "Dostane vypočítaný cíl", text: "AI nedostane tvoje osobní údaje – dostane pouze výsledek výpočtu. Například: „Sestav jídelníček na 2 150 kcal/den, cíl: zhubnout." },
              { icon: "2️⃣", title: "Rozdělí kalorie do jídel", text: "AI sama rozhodne jak rozložit kalorie během dne – typicky snídaně 20–25 %, oběd 30–35 %, večeře 25–30 %, svačina 10–15 %." },
              { icon: "3️⃣", title: "Vybere konkrétní jídla", text: "Na základě kalorického cíle, případných alergií a tvého záměru AI navrhne konkrétní jídla která dávají nutriční smysl." },
              { icon: "4️⃣", title: "Přidá praktický tip", text: "Na základě tvého cíle přidá jeden konkrétní tip – například jak načasovat jídla kolem tréninku nebo jak zvládnout chutě při deficitu." },
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="text-xl flex-shrink-0">{item.icon}</span>
                <div>
                  <strong className="text-gray-800">{item.title}</strong>
                  <br />{item.text}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="mt-5 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
        <p className="text-base text-amber-800">⚠️ Výpočty jsou orientační. Harris-Benedict rovnice má odchylku ±10–15 %. Pro přesné výsledky doporučujeme konzultaci s výživovým poradcem.</p>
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
<label className="block text-base font-medium text-gray-700 mb-2">🎯 Cíl</label>
<div className="grid grid-cols-3 gap-2">
{GOAL_OPTIONS.map((opt) => (
<OptionButton key={opt} label={opt} selected={goal === opt} onClick={() => setGoal(opt)} />
))}
</div>
</div>
  <div>
    <label className="block text-base font-medium text-gray-700 mb-2">👤 Pohlaví</label>
    <div className="grid grid-cols-2 gap-2">
      <OptionButton label="👨 Muž" selected={gender === "male"} onClick={() => setGender("male")} />
      <OptionButton label="👩 Žena" selected={gender === "female"} onClick={() => setGender("female")} />
    </div>
  </div>

  <div className="grid grid-cols-3 gap-3">
    <div>
      <label className="block text-base font-medium text-gray-700 mb-2">🎂 Věk</label>
      <div className="relative">
        <input
          type="number"
          placeholder="25"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base text-gray-800 bg-white focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/20"
        />
        <span className="absolute right-3 top-2.5 text-xs text-gray-400">let</span>
      </div>
    </div>
    <div>
      <label className="block text-base font-medium text-gray-700 mb-2">📏 Výška</label>
      <div className="relative">
        <input
          type="number"
          placeholder="175"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base text-gray-800 bg-white focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/20"
        />
        <span className="absolute right-3 top-2.5 text-sm text-gray-400">cm</span>
      </div>
    </div>
    <div>
      <label className="block text-base font-medium text-gray-700 mb-2">⚖️ Váha</label>
      <div className="relative">
        <input
          type="number"
          placeholder="70"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base text-gray-800 bg-white focus:outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/20"
        />
        <span className="absolute right-3 top-2.5 text-sm text-gray-400">kg</span>
      </div>
    </div>
  </div>

  <div>
    <label className="block text-base font-medium text-gray-700 mb-2">🏋️ Úroveň aktivity</label>
    <div className="grid grid-cols-2 gap-2">
      {ACTIVITY_OPTIONS.map((opt) => (
        <button
          key={opt.label}
          onClick={() => setActivity(opt)}
          className={`px-3 py-2.5 text-left rounded-2xl border transition-all ${
            activity.label === opt.label
              ? "border-[#1D9E75] bg-[#E1F5EE]"
              : "border-gray-200 bg-white hover:bg-gray-50"
          }`}
        >
          <div className={`text-base font-medium ${activity.label === opt.label ? "text-[#0F6E56]" : "text-gray-700"}`}>
            {opt.label}
          </div>
          <div className="text-sm text-gray-400 mt-0.5">{opt.desc}</div>
        </button>
      ))}
    </div>
  </div>

  {kcal && (
    <div className="bg-[#E1F5EE] rounded-xl px-4 py-3 flex items-center justify-between">
      <div>
        <div className="text-base font-medium text-[#085041]">Tvůj doporučený příjem</div>
        <div className="text-sm text-[#0F6E56] mt-0.5">Vypočítáno podle Harris-Benedict rovnice</div>
      </div>
      <div className="text-2xl font-semibold text-[#085041]">{kcal} kcal</div>
    </div>
  )}

  <div>
    <label className="block text-base font-medium text-gray-700 mb-2">🚫 Intolerance / alergie</label>
    <TagInput
      tags={allergies}
      onChange={setAllergies}
      placeholder="Např. laktóza, lepek, ořechy..."
      tagColor="red"
    />
  </div>

  {error && <ErrorCard message={error} />}

  <button className="btn-primary" onClick={generate} disabled={loading || !kcal}>
    ✨ Sestavit jídelníček
  </button>

  {loading && <LoadingCard message="Sestavuji jídelníček..." />}

  {plan && (
    <div className="space-y-3 mt-2">
      {calculatedKcal && (
        <p className="text-sm text-gray-400 text-center">Jídelníček sestavený na {calculatedKcal} kcal / den</p>
      )}
      {plan.days.map((day) => (
        <div key={day.day} className="card">
          <div className="flex justify-between items-center mb-3">
            <strong className="text-gray-900">{day.day}</strong>
            <span className="badge bg-amber-50 text-amber-700">🔥 {day.kcal} kcal</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-gray-50 rounded-lg p-2.5">
              <div className="text-gray-400 text-xs mb-0.5">🌅 Snídaně</div>
              <div className="text-gray-800">{day.snidane}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5">
              <div className="text-gray-400 text-xs mb-0.5">☀️ Oběd</div>
              <div className="text-gray-800">{day.obed}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5">
              <div className="text-gray-400 text-xs mb-0.5">🌙 Večeře</div>
              <div className="text-gray-800">{day.vecere}</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5">
              <div className="text-gray-400 text-xs mb-0.5">🍎 Svačina</div>
              <div className="text-gray-800">{day.svacina}</div>
            </div>
          </div>
        </div>
      ))}
      {plan.tip && (
        <div className="bg-[#E1F5EE] rounded-xl px-4 py-3">
          <p className="text-base text-[#0F6E56]">💡 <strong>Tip:</strong> {plan.tip}</p>
        </div>
      )}
    </div>
  )}
</div>
);
}