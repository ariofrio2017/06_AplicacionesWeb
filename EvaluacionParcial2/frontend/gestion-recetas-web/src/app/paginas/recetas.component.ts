import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RecetasServicio } from '../servicios/recetas.servicio';
import { IngredientesServicio } from '../servicios/ingredientes.servicio';
import {
  CrearActualizarRecetaSolicitud,
  Ingrediente,
  IngredienteEnRecetaSolicitud,
  Receta
} from '../modelos/recetas.modelo';

@Component({
  selector: 'app-recetas',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="encabezado">
      <div>
        <h1>Recetas</h1>
        <p>Crea, edita, elimina y consulta tus recetas con sus ingredientes.</p>
      </div>
    </div>

    @if (mensaje()) { <div class="alerta ok">{{ mensaje() }}</div> }
    @if (error()) { <div class="alerta error">{{ error() }}</div> }

    <div class="rejilla">
      <form (ngSubmit)="guardar()" class="tarjeta formulario">
        <h2>{{ editandoId() !== null ? 'Editar receta' : 'Nueva receta' }}</h2>

        <label>Nombre</label>
        <input [(ngModel)]="nombre" name="nombre" required placeholder="Ej. Seco de pollo" />

        <label>Descripción</label>
        <textarea [(ngModel)]="descripcion" name="descripcion" rows="3" placeholder="Preparación breve..."></textarea>

        <div class="fila-2">
          <div>
            <label>Tiempo (min)</label>
            <input type="number" [(ngModel)]="tiempoPreparacion" name="tiempo" min="1" required />
          </div>
          <div>
            <label>Dificultad</label>
            <select [(ngModel)]="dificultad" name="dificultad">
              <option value="Baja">Baja</option>
              <option value="Media">Media</option>
              <option value="Alta">Alta</option>
            </select>
          </div>
        </div>

        <div class="bloque-ing">
          <strong>Ingredientes de la receta</strong>
          <div class="fila-ing">
            <select [(ngModel)]="ingredienteIdSel" name="ingSel">
              @for (ing of ingredientes(); track ing.ingredienteId) {
                <option [ngValue]="ing.ingredienteId">{{ ing.nombre }} ({{ ing.unidad }})</option>
              }
            </select>
            <input type="number" [(ngModel)]="cantidadUsada" name="cant" min="0.01" step="0.01" />
            <input [(ngModel)]="unidadUsada" name="unidad" placeholder="g / ml" />
            <button type="button" class="btn-suave" (click)="agregarIngrediente()">Agregar</button>
          </div>

          <ul class="lista-chips">
            @for (item of ingredientesSeleccionados; track item.ingredienteId) {
              <li>
                <span>{{ nombreIngrediente(item.ingredienteId) }} · {{ item.cantidadUsada }} {{ item.unidadUsada }}</span>
                <button type="button" (click)="quitarIngrediente(item.ingredienteId)">×</button>
              </li>
            }
          </ul>
        </div>

        <div class="botones-form">
          <button type="submit" class="btn-primario">
            {{ editandoId() !== null ? 'Guardar cambios' : 'Crear receta' }}
          </button>
          @if (editandoId() !== null) {
            <button type="button" class="btn-secundario" (click)="cancelarEdicion()">Cancelar</button>
          }
        </div>
      </form>

      <section class="listado">
        @for (receta of recetas(); track receta.recetaId) {
          <article class="tarjeta receta-card">
            <div class="receta-top">
              <div>
                <h3>{{ receta.nombre }}</h3>
                <span class="badge">{{ receta.dificultad }}</span>
                <span class="meta">⏱ {{ receta.tiempoPreparacion }} min</span>
              </div>
              <div class="acciones-card">
                <button type="button" class="btn-secundario" (click)="editar(receta)">Editar</button>
                <button type="button" class="btn-peligro" (click)="eliminar(receta.recetaId)">Eliminar</button>
              </div>
            </div>

            @if (receta.descripcion) {
              <p class="desc">{{ receta.descripcion }}</p>
            }

            <ul class="ingredientes-lista">
              @for (ing of receta.ingredientes; track ing.ingredienteId) {
                <li>{{ ing.nombreIngrediente }}: <strong>{{ ing.cantidadUsada }} {{ ing.unidadUsada }}</strong></li>
              }
            </ul>
          </article>
        } @empty {
          <div class="tarjeta vacio">No hay recetas registradas todavía.</div>
        }
      </section>
    </div>
  `,
  styles: [`
    .encabezado h1 { margin: 0; color: var(--verde-oscuro); }
    .encabezado p { margin: 0.25rem 0 1.25rem; color: var(--texto-suave); }
    .rejilla { display: grid; grid-template-columns: 360px 1fr; gap: 1.25rem; align-items: start; }
    @media (max-width: 860px) { .rejilla { grid-template-columns: 1fr; } }
    .tarjeta { background: var(--superficie); border: 1px solid var(--borde); border-radius: 14px; padding: 1.25rem; }
    .formulario { display: flex; flex-direction: column; gap: 0.55rem; }
    .formulario h2 { margin: 0 0 0.35rem; font-size: 1.15rem; color: var(--verde-oscuro); }
    label { font-size: 0.85rem; font-weight: 600; color: var(--texto-suave); }
    input, textarea, select {
      width: 100%; padding: 0.55rem 0.65rem; border: 1px solid var(--borde);
      border-radius: 8px; font-family: inherit; background: #fbfdfb;
    }
    .fila-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
    .bloque-ing { background: var(--fondo); border: 1px solid var(--borde); border-radius: 10px; padding: 0.75rem; margin-top: 0.25rem; }
    .fila-ing { display: grid; grid-template-columns: 1.4fr 0.7fr 0.7fr auto; gap: 0.4rem; margin-top: 0.5rem; }
    .lista-chips { list-style: none; padding: 0; margin: 0.65rem 0 0; display: flex; flex-wrap: wrap; gap: 0.4rem; }
    .lista-chips li {
      display: inline-flex; align-items: center; gap: 0.35rem;
      background: var(--verde-suave); color: var(--verde-oscuro); padding: 0.25rem 0.55rem; border-radius: 999px; font-size: 0.82rem;
    }
    .lista-chips button { border: none; background: transparent; cursor: pointer; font-weight: 700; color: var(--verde-oscuro); }
    .botones-form { display: flex; gap: 0.5rem; margin-top: 0.4rem; }
    .listado { display: flex; flex-direction: column; gap: 0.85rem; }
    .receta-top { display: flex; justify-content: space-between; gap: 0.75rem; align-items: flex-start; }
    .receta-card h3 { margin: 0 0 0.35rem; }
    .badge { background: var(--verde-suave); color: var(--verde-oscuro); padding: 0.15rem 0.55rem; border-radius: 999px; font-size: 0.78rem; font-weight: 600; }
    .meta { color: var(--texto-suave); font-size: 0.85rem; margin-left: 0.4rem; }
    .desc { color: var(--texto-suave); margin: 0.65rem 0; }
    .ingredientes-lista { margin: 0.5rem 0 0; padding-left: 1.1rem; color: var(--texto); font-size: 0.92rem; }
    .acciones-card { display: flex; gap: 0.4rem; }
    button { cursor: pointer; border-radius: 8px; font-weight: 600; padding: 0.5rem 0.85rem; border: 1px solid transparent; }
    .btn-primario { background: var(--verde); color: #fff; }
    .btn-primario:hover { background: var(--verde-oscuro); }
    .btn-suave { background: var(--verde-suave); color: var(--verde-oscuro); }
    .btn-secundario { background: #fff; border-color: var(--borde); color: var(--texto); }
    .btn-peligro { background: var(--error-bg); color: var(--error-txt); }
    .alerta { padding: 0.75rem 1rem; border-radius: 10px; margin-bottom: 1rem; font-weight: 500; }
    .alerta.ok { background: var(--verde-suave); color: var(--verde-oscuro); }
    .alerta.error { background: var(--error-bg); color: var(--error-txt); }
    .vacio { text-align: center; color: var(--texto-suave); }
  `]
})
export class RecetasComponent implements OnInit {
  private readonly recetasServicio = inject(RecetasServicio);
  private readonly ingredientesServicio = inject(IngredientesServicio);

  recetas = signal<Receta[]>([]);
  ingredientes = signal<Ingrediente[]>([]);
  editandoId = signal<number | null>(null);
  mensaje = signal('');
  error = signal('');

  nombre = '';
  descripcion = '';
  tiempoPreparacion = 30;
  dificultad = 'Media';

  ingredienteIdSel: number | null = null;
  cantidadUsada = 100;
  unidadUsada = 'g';
  ingredientesSeleccionados: IngredienteEnRecetaSolicitud[] = [];

  ngOnInit(): void {
    this.cargarTodo();
  }

  cargarTodo(): void {
    this.error.set('');
    this.ingredientesServicio.obtenerTodos().subscribe({
      next: (lista) => {
        this.ingredientes.set(lista);
        if (lista.length > 0 && this.ingredienteIdSel === null) {
          this.ingredienteIdSel = lista[0].ingredienteId;
          this.unidadUsada = lista[0].unidad;
        }
      },
      error: () => this.error.set('No se pudieron cargar los ingredientes.')
    });

    this.recetasServicio.obtenerTodas().subscribe({
      next: (lista) => this.recetas.set(lista),
      error: () => this.error.set('No se pudieron cargar las recetas.')
    });
  }

  agregarIngrediente(): void {
    if (!this.ingredienteIdSel || this.cantidadUsada <= 0) return;
    const existente = this.ingredientesSeleccionados.find(i => i.ingredienteId === this.ingredienteIdSel);
    if (existente) {
      existente.cantidadUsada = this.cantidadUsada;
      existente.unidadUsada = this.unidadUsada || 'g';
    } else {
      this.ingredientesSeleccionados.push({
        ingredienteId: this.ingredienteIdSel,
        cantidadUsada: this.cantidadUsada,
        unidadUsada: this.unidadUsada || 'g'
      });
    }
  }

  quitarIngrediente(id: number): void {
    this.ingredientesSeleccionados = this.ingredientesSeleccionados.filter(i => i.ingredienteId !== id);
  }

  nombreIngrediente(id: number): string {
    return this.ingredientes().find(i => i.ingredienteId === id)?.nombre ?? `ID ${id}`;
  }

  guardar(): void {
    if (!this.nombre.trim()) return;
    this.error.set('');

    const carga: CrearActualizarRecetaSolicitud = {
      nombre: this.nombre.trim(),
      descripcion: this.descripcion.trim() || null,
      tiempoPreparacion: this.tiempoPreparacion,
      dificultad: this.dificultad,
      ingredientes: [...this.ingredientesSeleccionados]
    };

    const id = this.editandoId();
    if (id !== null) {
      this.recetasServicio.actualizar(id, carga).subscribe({
        next: () => {
          this.mensaje.set('Receta actualizada.');
          this.cancelarEdicion();
          this.cargarTodo();
        },
        error: () => this.error.set('No se pudo actualizar la receta.')
      });
    } else {
      this.recetasServicio.crear(carga).subscribe({
        next: () => {
          this.mensaje.set('Receta creada.');
          this.cancelarEdicion();
          this.cargarTodo();
        },
        error: () => this.error.set('No se pudo crear la receta.')
      });
    }
  }

  editar(receta: Receta): void {
    this.editandoId.set(receta.recetaId);
    this.nombre = receta.nombre;
    this.descripcion = receta.descripcion ?? '';
    this.tiempoPreparacion = receta.tiempoPreparacion;
    this.dificultad = receta.dificultad;
    this.ingredientesSeleccionados = receta.ingredientes.map(i => ({
      ingredienteId: i.ingredienteId,
      cantidadUsada: i.cantidadUsada,
      unidadUsada: i.unidadUsada
    }));
  }

  eliminar(id: number): void {
    this.recetasServicio.eliminar(id).subscribe({
      next: () => {
        this.mensaje.set('Receta eliminada.');
        this.cargarTodo();
      },
      error: () => this.error.set('No se pudo eliminar la receta.')
    });
  }

  cancelarEdicion(): void {
    this.editandoId.set(null);
    this.nombre = '';
    this.descripcion = '';
    this.tiempoPreparacion = 30;
    this.dificultad = 'Media';
    this.ingredientesSeleccionados = [];
  }
}
