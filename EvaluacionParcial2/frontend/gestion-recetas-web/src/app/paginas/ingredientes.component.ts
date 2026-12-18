import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IngredientesServicio } from '../servicios/ingredientes.servicio';
import { CrearIngredienteSolicitud, Ingrediente } from '../modelos/recetas.modelo';

@Component({
  selector: 'app-ingredientes',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="encabezado">
      <h1>Ingredientes</h1>
      <p>Catálogo base con cantidades, unidades y calorías.</p>
    </div>

    @if (mensaje()) { <div class="alerta ok">{{ mensaje() }}</div> }
    @if (error()) { <div class="alerta error">{{ error() }}</div> }

    <div class="rejilla">
      <form (ngSubmit)="guardar()" class="tarjeta formulario">
        <h2>{{ editandoId() !== null ? 'Editar ingrediente' : 'Nuevo ingrediente' }}</h2>

        <label>Nombre</label>
        <input [(ngModel)]="nombre" name="nombre" required placeholder="Ej. Tomate" />

        <div class="fila-2">
          <div>
            <label>Cantidad</label>
            <input type="number" [(ngModel)]="cantidad" name="cantidad" min="0" step="0.01" required />
          </div>
          <div>
            <label>Unidad</label>
            <input [(ngModel)]="unidad" name="unidad" required placeholder="g, ml, un" />
          </div>
        </div>

        <label>Calorías</label>
        <input type="number" [(ngModel)]="calorias" name="calorias" min="0" step="0.01" required />

        <div class="botones">
          <button type="submit" class="btn-primario">
            {{ editandoId() !== null ? 'Guardar cambios' : 'Registrar' }}
          </button>
          @if (editandoId() !== null) {
            <button type="button" class="btn-secundario" (click)="limpiar()">Cancelar</button>
          }
        </div>
      </form>

      <section class="tarjeta tabla-wrap">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Cantidad</th>
              <th>Calorías</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (ing of ingredientes(); track ing.ingredienteId) {
              <tr>
                <td><strong>{{ ing.nombre }}</strong></td>
                <td>{{ ing.cantidad }} {{ ing.unidad }}</td>
                <td>{{ ing.calorias }} kcal</td>
                <td class="acciones">
                  <button type="button" class="btn-secundario" (click)="editar(ing)">Editar</button>
                  <button type="button" class="btn-peligro" (click)="eliminar(ing.ingredienteId)">Eliminar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    </div>
  `,
  styles: [`
    h1 { margin: 0; color: var(--verde-oscuro); }
    .encabezado p { margin: 0.25rem 0 1.25rem; color: var(--texto-suave); }
    .rejilla { display: grid; grid-template-columns: 340px 1fr; gap: 1.25rem; align-items: start; }
    @media (max-width: 860px) { .rejilla { grid-template-columns: 1fr; } }
    .tarjeta { background: var(--superficie); border: 1px solid var(--borde); border-radius: 14px; padding: 1.25rem; }
    .formulario { display: flex; flex-direction: column; gap: 0.55rem; }
    .formulario h2 { margin: 0 0 0.35rem; font-size: 1.15rem; color: var(--verde-oscuro); }
    label { font-size: 0.85rem; font-weight: 600; color: var(--texto-suave); }
    input { width: 100%; padding: 0.55rem 0.65rem; border: 1px solid var(--borde); border-radius: 8px; background: #fbfdfb; }
    .fila-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; }
    .botones, .acciones { display: flex; gap: 0.4rem; }
    .botones { margin-top: 0.4rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--borde); font-size: 0.92rem; }
    th { color: var(--texto-suave); font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; }
    button { cursor: pointer; border-radius: 8px; font-weight: 600; padding: 0.45rem 0.8rem; border: 1px solid transparent; }
    .btn-primario { background: var(--verde); color: #fff; }
    .btn-secundario { background: #fff; border-color: var(--borde); color: var(--texto); }
    .btn-peligro { background: var(--error-bg); color: var(--error-txt); }
    .alerta { padding: 0.75rem 1rem; border-radius: 10px; margin-bottom: 1rem; font-weight: 500; }
    .alerta.ok { background: var(--verde-suave); color: var(--verde-oscuro); }
    .alerta.error { background: var(--error-bg); color: var(--error-txt); }
  `]
})
export class IngredientesComponent implements OnInit {
  private readonly servicio = inject(IngredientesServicio);

  ingredientes = signal<Ingrediente[]>([]);
  editandoId = signal<number | null>(null);
  mensaje = signal('');
  error = signal('');

  nombre = '';
  cantidad = 1000;
  unidad = 'g';
  calorias = 100;

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.error.set('');
    this.servicio.obtenerTodos().subscribe({
      next: (lista) => this.ingredientes.set(lista),
      error: () => this.error.set('No se pudieron cargar los ingredientes.')
    });
  }

  guardar(): void {
    if (!this.nombre.trim()) return;
    this.error.set('');

    const carga: CrearIngredienteSolicitud = {
      nombre: this.nombre.trim(),
      cantidad: this.cantidad,
      unidad: this.unidad.trim() || 'g',
      calorias: this.calorias
    };

    const id = this.editandoId();
    if (id !== null) {
      this.servicio.actualizar(id, carga).subscribe({
        next: () => {
          this.mensaje.set('Ingrediente actualizado.');
          this.limpiar();
          this.cargar();
        },
        error: () => this.error.set('No se pudo actualizar el ingrediente.')
      });
    } else {
      this.servicio.crear(carga).subscribe({
        next: () => {
          this.mensaje.set('Ingrediente registrado.');
          this.limpiar();
          this.cargar();
        },
        error: () => this.error.set('No se pudo registrar el ingrediente.')
      });
    }
  }

  editar(ing: Ingrediente): void {
    this.editandoId.set(ing.ingredienteId);
    this.nombre = ing.nombre;
    this.cantidad = ing.cantidad;
    this.unidad = ing.unidad;
    this.calorias = ing.calorias;
  }

  eliminar(id: number): void {
    this.servicio.eliminar(id).subscribe({
      next: () => {
        this.mensaje.set('Ingrediente eliminado.');
        this.cargar();
      },
      error: () => this.error.set('No se puede eliminar un ingrediente en uso o hubo un error.')
    });
  }

  limpiar(): void {
    this.editandoId.set(null);
    this.nombre = '';
    this.cantidad = 1000;
    this.unidad = 'g';
    this.calorias = 100;
  }
}
