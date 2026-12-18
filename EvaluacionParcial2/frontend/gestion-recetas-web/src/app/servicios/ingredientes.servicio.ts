import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CrearIngredienteSolicitud, Ingrediente } from '../modelos/recetas.modelo';

@Injectable({ providedIn: 'root' })
export class IngredientesServicio {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.urlApi}/ingredientes`;

  obtenerTodos(): Observable<Ingrediente[]> {
    return this.http.get<Ingrediente[]>(this.url);
  }

  crear(solicitud: CrearIngredienteSolicitud): Observable<Ingrediente> {
    return this.http.post<Ingrediente>(this.url, solicitud);
  }

  actualizar(id: number, solicitud: CrearIngredienteSolicitud): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, solicitud);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
