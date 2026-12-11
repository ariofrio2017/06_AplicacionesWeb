import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DetalleFactura {
  id: number;
  facturaId: number;
  codigoProducto: string;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotalItem: number;
}

export interface Factura {
  id: number;
  numeroComprobante: string;
  claveAcceso: string;
  fechaEmision: string;
  estadoAutorizacion: string;
  numeroAutorizacion: string;
  fechaAutorizacion: string;
  rucEmisor: string;
  razonSocialEmisor: string;
  direccionEmisor: string;
  identificacionCliente: string;
  nombreCliente: string;
  correoCliente?: string | null;
  direccionCliente?: string | null;
  formaPago: string;
  subtotal: number;
  descuento: number;
  iva: number;
  total: number;
  detalles: DetalleFactura[];
}

@Injectable({
  providedIn: 'root'
})
export class FacturaService {
  private urlApi = 'http://localhost:5067/api/facturas';

  constructor(private http: HttpClient) {}

  obtenerFacturas(): Observable<Factura[]> {
    return this.http.get<Factura[]>(this.urlApi);
  }
}
