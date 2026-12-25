import { Routes } from '@angular/router';
import { RecipesPage } from './meals/recipes-page';
import { FridgePage } from './meals/fridge-page';
import { WeekPage } from './meals/week-page';

export const routes: Routes = [
  { path: '', component: WeekPage },
  { path: 'recipes', component: RecipesPage },
  { path: 'fridge', component: FridgePage },
];
