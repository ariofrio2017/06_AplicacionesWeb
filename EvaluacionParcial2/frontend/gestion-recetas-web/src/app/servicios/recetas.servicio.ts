import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CrearActualizarRecetaSolicitud, Receta } from '../modelos/recetas.modelo';

@Injectable({ providedIn: 'root' })
export class RecetasServicio {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.urlApi}/recetas`;

  obtenerTodas(): Observable<Receta[]> {
    return this.http.get<Receta[]>(this.url);
  }

  crear(solicitud: CrearActualizarRecetaSolicitud): Observable<Receta> {
    return this.http.post<Receta>(this.url, solicitud);
  }

  actualizar(id: number, solicitud: CrearActualizarRecetaSolicitud): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, solicitud);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
