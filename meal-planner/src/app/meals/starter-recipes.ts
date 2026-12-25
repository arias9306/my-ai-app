import type { Recipe } from './meal';

export const STARTER_RECIPES: Recipe[] = [
  {
    id: 'tomato-pasta',
    name: 'Tomato pasta',
    ingredients: [
      { name: 'pasta', quantity: 200, unit: 'g' },
      { name: 'tomato', quantity: 4, unit: 'piece' },
      { name: 'onion', quantity: 1, unit: 'piece' },
    ],
  },
  {
    id: 'vegetable-omelette',
    name: 'Vegetable omelette',
    ingredients: [
      { name: 'egg', quantity: 4, unit: 'piece' },
      { name: 'bell pepper', quantity: 1, unit: 'piece' },
      { name: 'onion', quantity: 1, unit: 'piece' },
    ],
  },
  {
    id: 'chicken-rice',
    name: 'Chicken with rice',
    ingredients: [
      { name: 'chicken breast', quantity: 300, unit: 'g' },
      { name: 'rice', quantity: 150, unit: 'g' },
      { name: 'bell pepper', quantity: 2, unit: 'piece' },
    ],
  },
];
