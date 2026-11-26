import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Producto, ProductoService } from '../../services/producto';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class ProductosComponent implements OnInit {
  private productoService = inject(ProductoService);

  productos = signal<Producto[]>([]);
  mensaje = signal<{ texto: string; tipo: 'success' | 'danger' } | null>(null);

  productoForm: Producto = { nombre: '', descripcion: '', precio: 0, stock: 0 };
  editando = false;

  ngOnInit(): void {
    this.cargarProductos();
  }

  mostrarAlerta(texto: string, tipo: 'success' | 'danger' = 'success'): void {
    this.mensaje.set({ texto, tipo });
    setTimeout(() => this.mensaje.set(null), 3500);
  }

  cargarProductos(): void {
    this.productoService.listar().subscribe({
      next: (data) => this.productos.set(data),
      error: (err) => {
        console.error('Error al listar productos:', err);
        this.mostrarAlerta('Error al cargar los productos.', 'danger');
      }
    });
  }

  guardar(): void {
    if (!this.productoForm.nombre.trim()) return;

    if (this.editando && this.productoForm.id) {
      this.productoService.actualizar(this.productoForm.id, this.productoForm).subscribe({
        next: () => {
          this.limpiarFormulario();
          this.cargarProductos();
          this.mostrarAlerta('Producto actualizado correctamente.');
        },
        error: (err) => {
          console.error('Error al actualizar:', err);
          this.mostrarAlerta('No se pudo actualizar el producto.', 'danger');
        }
      });
    } else {
      this.productoService.crear(this.productoForm).subscribe({
        next: () => {
          this.limpiarFormulario();
          this.cargarProductos();
          this.mostrarAlerta('Producto guardado correctamente.');
        },
        error: (err) => {
          console.error('Error al insertar:', err);
          this.mostrarAlerta('No se pudo guardar el producto.', 'danger');
        }
      });
    }
  }

  seleccionarParaEditar(item: Producto): void {
    this.productoForm = { ...item };
    this.editando = true;
  }

  eliminar(id?: number): void {
    if (!id) return;
    this.productoService.eliminar(id).subscribe({
      next: () => {
        this.cargarProductos();
        this.mostrarAlerta('Producto eliminado correctamente.');
      },
      error: (err) => {
        console.error('Error al eliminar:', err);
        this.mostrarAlerta('No se pudo eliminar el producto.', 'danger');
      }
    });
  }

  limpiarFormulario(): void {
    this.productoForm = { nombre: '', descripcion: '', precio: 0, stock: 0 };
    this.editando = false;
  }
}
