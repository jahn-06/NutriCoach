"use client";

import { useState } from "react";
import RecipeTab from "./tabs/RecipeTab";
import MealPlanTab from "./tabs/MealPlanTab";
import AnalyzeTab from "./tabs/AnalyzeTab";

const tabs = [
  { id: "recipe", label: "🍽️ Recept na míru" },
  { id: "mealplan", label: "📅 Jídelníček" },
  { id: "analyze", label: "📊 Analýza receptu" },
];

export default function NutriCoachApp() {
  const [activeTab, setActiveTab] = useState("recipe");

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-5xl font-medium tracking-tight text-gray-900">
          🌿 NutriCoach
        </h1>
        <p className="text-gray-500 mt-1 text-lg">
          AI asistent pro zdravé stravování
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2.5 px-3 text-base font-medium rounded-lg transition-all ${
              activeTab === tab.id
                ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      {activeTab === "recipe" && <RecipeTab />}
      {activeTab === "mealplan" && <MealPlanTab />}
      {activeTab === "analyze" && <AnalyzeTab />}
    </div>
  );
}
