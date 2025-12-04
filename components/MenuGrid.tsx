import React from 'react';
import { DayPlan, MealType, Dish } from '../types';
import { Plus, Trash2, Utensils, Coffee, Moon } from 'lucide-react';

interface MenuGridProps {
  days: DayPlan[];
  onAddDish: (dayId: string, type: MealType) => void;
  onRemoveDish: (dayId: string, type: MealType) => void;
}

const MealIcon = ({ type }: { type: MealType }) => {
  switch (type) {
    case MealType.BREAKFAST: return <Coffee size={16} className="text-orange-500" />;
    case MealType.LUNCH: return <Utensils size={16} className="text-emerald-600" />;
    case MealType.DINNER: return <Moon size={16} className="text-indigo-500" />;
    default: return <Utensils size={16} />;
  }
};

export const MenuGrid: React.FC<MenuGridProps> = ({ days, onAddDish, onRemoveDish }) => {
  const mealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
      {days.map((day) => (
        <div key={day.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col transition-all hover:shadow-md">
          <div className="bg-slate-50 p-3 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 uppercase tracking-wide text-sm">{day.name}</h3>
          </div>
          
          <div className="p-3 space-y-3 flex-1">
            {mealTypes.map((type) => {
              const dish = day.meals[type];
              return (
                <div key={type} className="group relative">
                  <div className="flex items-center gap-2 mb-1">
                    <MealIcon type={type} />
                    <span className="text-xs font-medium text-slate-400 uppercase">{type}</span>
                  </div>
                  
                  {dish ? (
                    <div className="bg-white border border-slate-200 rounded-lg p-3 relative group-hover:border-blue-400 transition-colors">
                      <p className="text-sm text-slate-800 font-medium pr-6">{dish.name}</p>
                      {dish.calories && <p className="text-xs text-slate-400 mt-1">{dish.calories} kcal</p>}
                      <button 
                        onClick={() => onRemoveDish(day.id, type)}
                        className="absolute top-2 right-2 text-slate-300 hover:text-red-500 transition-colors"
                        title="Eliminar plato"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => onAddDish(day.id, type)}
                      className="w-full py-3 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 text-sm hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-all flex items-center justify-center gap-2"
                    >
                      <Plus size={16} />
                      <span>Añadir</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};