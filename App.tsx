import React, { useState, useEffect } from 'react';
import { MenuGrid } from './components/MenuGrid';
import { PDFExporter } from './components/PDFExporter';
import { DishModal } from './components/DishModal';
import { generateWeeklyMenu } from './services/geminiService';
import { DayPlan, DAYS_OF_WEEK, Dish, MealType } from './types';
import { ChefHat, Sparkles, RotateCcw, Loader2 } from 'lucide-react';

const INITIAL_DAYS: DayPlan[] = DAYS_OF_WEEK.map(d => ({
  id: d.id,
  name: d.name,
  meals: {}
}));

export default function App() {
  const [weekPlan, setWeekPlan] = useState<DayPlan[]>(INITIAL_DAYS);
  const [dishLibrary, setDishLibrary] = useState<Dish[]>([]);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDayId, setActiveDayId] = useState<string | null>(null);
  const [activeMealType, setActiveMealType] = useState<MealType | null>(null);

  // AI Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPreferences, setAiPreferences] = useState('');

  // Hydrate library from local storage (mock logic here, usually effectively handled by effects)
  useEffect(() => {
    // In a real app, load saved dishes here
  }, []);

  const handleOpenAddDish = (dayId: string, type: MealType) => {
    setActiveDayId(dayId);
    setActiveMealType(type);
    setIsModalOpen(true);
  };

  const handleSelectDish = (dish: Dish) => {
    if (activeDayId && activeMealType) {
      const newPlan = weekPlan.map(day => {
        if (day.id === activeDayId) {
          return {
            ...day,
            meals: {
              ...day.meals,
              [activeMealType]: dish
            }
          };
        }
        return day;
      });
      setWeekPlan(newPlan);
      
      // Add to library if not exists
      if (!dishLibrary.find(d => d.name === dish.name)) {
        setDishLibrary(prev => [...prev, dish]);
      }
    }
    setIsModalOpen(false);
  };

  const handleRemoveDish = (dayId: string, type: MealType) => {
    const newPlan = weekPlan.map(day => {
      if (day.id === dayId) {
        const newMeals = { ...day.meals };
        delete newMeals[type];
        return { ...day, meals: newMeals };
      }
      return day;
    });
    setWeekPlan(newPlan);
  };

  const handleGenerateMenu = async () => {
    if (!aiPreferences.trim()) {
        alert("Por favor, introduce una preferencia (ej. 'Dieta Mediterránea', 'Vegetariano').");
        return;
    }
    setIsGenerating(true);
    try {
      const generatedPlan = await generateWeeklyMenu(aiPreferences);
      setWeekPlan(generatedPlan);
      
      // Update library with new dishes found
      const newDishes: Dish[] = [];
      generatedPlan.forEach(day => {
        Object.values(day.meals).forEach(meal => {
            if (meal) newDishes.push(meal);
        });
      });
      setDishLibrary(prev => [...prev, ...newDishes]);

    } catch (error) {
      console.error("Failed to generate menu", error);
      alert("Hubo un error generando el menú. Asegúrate de tener configurada la API Key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClearWeek = () => {
    if(window.confirm('¿Estás seguro de que quieres borrar todo el menú?')) {
        setWeekPlan(INITIAL_DAYS);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-600">
            <div className="bg-emerald-100 p-2 rounded-lg">
                <ChefHat size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">MenuMate<span className="text-emerald-500">AI</span></h1>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
                onClick={handleClearWeek}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Limpiar Semana"
            >
                <RotateCcw size={18} />
            </button>
            <div className="h-6 w-px bg-slate-200 mx-2 hidden sm:block"></div>
            <PDFExporter days={weekPlan} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* AI Control Panel */}
        <section className="mb-8 bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="flex-1 w-full">
                    <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                        <Sparkles size={16} className="text-purple-500" />
                        Generar Menú Automático
                    </label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            value={aiPreferences}
                            onChange={(e) => setAiPreferences(e.target.value)}
                            placeholder="Ej. Dieta equilibrada, bajo en sal, comida mexicana..." 
                            className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                        />
                        <button 
                            onClick={handleGenerateMenu}
                            disabled={isGenerating}
                            className="bg-purple-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-70 flex items-center gap-2 whitespace-nowrap shadow-md shadow-purple-200"
                        >
                            {isGenerating ? <Loader2 className="animate-spin" size={20}/> : <Sparkles size={20}/>}
                            {isGenerating ? 'Pensando...' : 'Generar Semana'}
                        </button>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                        Usa la IA para rellenar automáticamente todos los huecos de la semana.
                    </p>
                </div>
            </div>
        </section>

        {/* Grid */}
        <MenuGrid 
          days={weekPlan} 
          onAddDish={handleOpenAddDish}
          onRemoveDish={handleRemoveDish} 
        />
      </main>

      {/* Modals */}
      {activeDayId && activeMealType && (
        <DishModal 
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSelect={handleSelectDish}
            targetDay={activeDayId}
            targetType={activeMealType}
            existingDishes={dishLibrary}
        />
      )}

    </div>
  );
}