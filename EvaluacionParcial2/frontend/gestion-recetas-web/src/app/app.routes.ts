import { Routes } from '@angular/router';
import { InicioComponent } from './paginas/inicio.component';
import { RecetasComponent } from './paginas/recetas.component';
import { IngredientesComponent } from './paginas/ingredientes.component';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'recetas', component: RecetasComponent },
  { path: 'ingredientes', component: IngredientesComponent },
  { path: '**', redirectTo: '' }
];
