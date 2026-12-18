import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecetasServicio } from '../servicios/recetas.servicio';
import { IngredientesServicio } from '../servicios/ingredientes.servicio';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  template: `
    <section class="portada">
      <span class="etiqueta">Evaluación Parcial II · .NET + Angular</span>
      <h1>Sistema de Gestión de Recetas</h1>
      <p>
        Administra tu catálogo de ingredientes y arma recetas con tiempos, dificultad y cantidades
        respaldadas en SQL Server.
      </p>
      <div class="acciones">
        <a routerLink="/recetas" class="btn btn-primario">Ir a Recetas</a>
        <a routerLink="/ingredientes" class="btn btn-secundario">Gestionar Ingredientes</a>
      </div>
    </section>

    <section class="metricas">
      <article class="tarjeta">
        <span class="metrica-label">Recetas registradas</span>
        <strong class="metrica-valor">{{ totalRecetas() }}</strong>
      </article>
      <article class="tarjeta">
        <span class="metrica-label">Ingredientes disponibles</span>
        <strong class="metrica-valor">{{ totalIngredientes() }}</strong>
      </article>
    </section>
  `,
  styles: [`
    .portada {
      background: linear-gradient(135deg, #e8f2ea 0%, #ffffff 70%);
      border: 1px solid var(--borde);
      border-radius: 16px;
      padding: 2.5rem;
      margin-bottom: 1.5rem;
    }
    .etiqueta {
      display: inline-block;
      background: var(--verde-suave);
      color: var(--verde-oscuro);
      font-size: 0.82rem;
      font-weight: 600;
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      margin-bottom: 0.9rem;
    }
    h1 { margin: 0 0 0.75rem; font-size: 2rem; color: var(--verde-oscuro); }
    p { margin: 0 0 1.5rem; color: var(--texto-suave); max-width: 62ch; line-height: 1.6; }
    .acciones { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .btn {
      text-decoration: none;
      padding: 0.65rem 1.15rem;
      border-radius: 10px;
      font-weight: 600;
      border: 1px solid transparent;
    }
    .btn-primario { background: var(--verde); color: #fff; }
    .btn-primario:hover { background: var(--verde-oscuro); }
    .btn-secundario { background: #fff; color: var(--verde-oscuro); border-color: var(--borde); }
    .metricas { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
    .tarjeta {
      background: var(--superficie);
      border: 1px solid var(--borde);
      border-radius: 14px;
      padding: 1.35rem;
    }
    .metrica-label { display: block; color: var(--texto-suave); font-size: 0.9rem; }
    .metrica-valor { display: block; font-size: 2rem; color: var(--verde); margin-top: 0.35rem; }
  `]
})
export class InicioComponent implements OnInit {
  private readonly recetasServicio = inject(RecetasServicio);
  private readonly ingredientesServicio = inject(IngredientesServicio);

  totalRecetas = signal(0);
  totalIngredientes = signal(0);

  ngOnInit(): void {
    this.recetasServicio.obtenerTodas().subscribe({
      next: (lista) => this.totalRecetas.set(lista.length)
    });
    this.ingredientesServicio.obtenerTodos().subscribe({
      next: (lista) => this.totalIngredientes.set(lista.length)
    });
  }
}
