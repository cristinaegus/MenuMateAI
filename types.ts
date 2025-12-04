export enum MealType {
  BREAKFAST = 'Desayuno',
  LUNCH = 'Almuerzo',
  DINNER = 'Cena',
  SNACK = 'Merienda'
}

export interface Dish {
  id: string;
  name: string;
  type: MealType;
  calories?: number;
  ingredients?: string[];
}

export interface DayPlan {
  id: string; // e.g., 'monday'
  name: string; // e.g., 'Lunes'
  meals: {
    [key in MealType]?: Dish | null;
  };
}

export interface WeeklyMenu {
  id: string;
  weekStart: string;
  days: DayPlan[];
}

export const DAYS_OF_WEEK = [
  { id: 'monday', name: 'Lunes' },
  { id: 'tuesday', name: 'Martes' },
  { id: 'wednesday', name: 'Miércoles' },
  { id: 'thursday', name: 'Jueves' },
  { id: 'friday', name: 'Viernes' },
  { id: 'saturday', name: 'Sábado' },
  { id: 'sunday', name: 'Domingo' },
];