import React, { useState } from 'react';
import { X, Check, Sparkles, Search } from 'lucide-react';
import { Dish, MealType } from '../types';
import { suggestDish } from '../services/geminiService';

interface DishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (dish: Dish) => void;
  targetDay: string;
  targetType: MealType;
  existingDishes: Dish[];
}

export const DishModal: React.FC<DishModalProps> = ({ isOpen, onClose, onSelect, targetType, targetDay, existingDishes }) => {
  const [customDishName, setCustomDishName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<Dish[]>([]);

  if (!isOpen) return null;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customDishName.trim()) {
      onSelect({
        id: crypto.randomUUID(),
        name: customDishName,
        type: targetType
      });
      setCustomDishName('');
    }
  };

  const handleAiSuggest = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const suggestions = await suggestDish(aiPrompt, targetType);
      setAiSuggestions(suggestions);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  // Filter existing dishes by type and search term
  const filteredDishes = existingDishes.filter(d => 
    (d.type === targetType || !d.type) && 
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">
            Elegir {targetType}
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200 text-slate-500 transition">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-6">
          
          {/* Option 1: Quick Add */}
          <section>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Entrada Manual</h3>
            <form onSubmit={handleCustomSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Ej. Ensalada César..."
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={customDishName}
                onChange={(e) => setCustomDishName(e.target.value)}
                autoFocus
              />
              <button 
                type="submit" 
                disabled={!customDishName.trim()}
                className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <Check size={18} />
              </button>
            </form>
          </section>

          {/* Option 2: AI Suggest */}
          <section className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
             <div className="flex items-center gap-2 mb-2">
                <Sparkles size={16} className="text-indigo-600" />
                <h3 className="text-sm font-bold text-indigo-800">Sugerencias IA</h3>
             </div>
             <div className="flex gap-2 mb-3">
               <input 
                 type="text"
                 placeholder="Ej. bajo en carbohidratos, con pollo..."
                 className="flex-1 px-3 py-2 text-sm border border-indigo-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                 value={aiPrompt}
                 onChange={(e) => setAiPrompt(e.target.value)}
               />
               <button 
                 onClick={handleAiSuggest}
                 disabled={isGenerating || !aiPrompt.trim()}
                 className="bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50"
               >
                 {isGenerating ? '...' : 'Generar'}
               </button>
             </div>
             
             {aiSuggestions.length > 0 && (
                <div className="space-y-2">
                    {aiSuggestions.map(dish => (
                        <button
                            key={dish.id}
                            onClick={() => onSelect(dish)}
                            className="w-full text-left bg-white p-2 rounded-lg border border-indigo-100 text-sm hover:border-indigo-300 hover:shadow-sm text-indigo-900 flex justify-between"
                        >
                            <span>{dish.name}</span>
                            {dish.calories && <span className="text-indigo-400 text-xs">{dish.calories} kcal</span>}
                        </button>
                    ))}
                </div>
             )}
          </section>

          {/* Option 3: Select from Library */}
          <section>
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recientes / Favoritos</h3>
                <div className="relative">
                    <Search size={12} className="absolute left-2 top-1.5 text-slate-400"/>
                    <input 
                        className="pl-6 pr-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs focus:outline-none focus:border-slate-400"
                        placeholder="Buscar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
            
            <div className="grid grid-cols-1 gap-2">
              {filteredDishes.length === 0 ? (
                <p className="text-center text-slate-400 text-sm py-4 italic">No hay platos recientes.</p>
              ) : (
                filteredDishes.map(dish => (
                  <button
                    key={dish.id}
                    onClick={() => onSelect(dish)}
                    className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-emerald-300 hover:bg-emerald-50 transition-all text-left group"
                  >
                    <span className="text-slate-700 font-medium group-hover:text-emerald-800">{dish.name}</span>
                    <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-full group-hover:bg-emerald-100 group-hover:text-emerald-600">{dish.type}</span>
                  </button>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};