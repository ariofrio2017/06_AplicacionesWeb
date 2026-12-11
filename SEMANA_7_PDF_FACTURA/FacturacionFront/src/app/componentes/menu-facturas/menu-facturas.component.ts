import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { jsPDF } from 'jspdf';
import { Factura, FacturaService } from '../../servicios/factura.service';

@Component({
  selector: 'app-menu-facturas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-facturas.component.html',
  styleUrl: './menu-facturas.component.css'
})
export class MenuFacturasComponent implements OnInit {
  facturas = signal<Factura[]>([]);
  cargando = signal(false);
  errorMensaje = signal('');

  constructor(private facturaService: FacturaService) {}

  ngOnInit(): void {
    this.cargarFacturas();
  }

  cargarFacturas(): void {
    this.cargando.set(true);
    this.errorMensaje.set('');

    this.facturaService.obtenerFacturas().subscribe({
      next: (datos) => {
        this.facturas.set(datos);
        this.cargando.set(false);
      },
      error: () => {
        this.errorMensaje.set('No se pudieron cargar las facturas. Revisa que C# esté corriendo en http://localhost:5067.');
        this.cargando.set(false);
      }
    });
  }

  imprimirRide(factura: Factura): void {
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const margenX = 14;
    const anchoUtil = 182; // 210 - 2*14
    let y = 14;

    // Barra superior decorativa
    doc.setFillColor(15, 23, 42); // Azul pizarra oscuro
    doc.rect(margenX, y, anchoUtil, 14, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('RIDE - FACTURA ELECTRÓNICA', margenX + 4, y + 9);

    doc.setFontSize(9.5);
    doc.text(`ESTADO: ${factura.estadoAutorizacion}`, margenX + anchoUtil - 4, y + 9, { align: 'right' });

    // Datos del emisor y comprobante en dos columnas
    doc.setTextColor(30, 41, 59);
    y += 20;

    // Caja izquierda: Emisor
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margenX, y, 92, 28, 2, 2, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(factura.razonSocialEmisor, margenX + 3, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`RUC: ${factura.rucEmisor}`, margenX + 3, y + 12);
    const lineasDirEmisor = doc.splitTextToSize(`Dir.: ${factura.direccionEmisor}`, 86);
    doc.text(lineasDirEmisor, margenX + 3, y + 18);

    // Caja derecha: Comprobante y autorización
    doc.roundedRect(margenX + 96, y, 86, 28, 2, 2, 'S');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(`No. ${factura.numeroComprobante}`, margenX + 99, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Emisión: ${this.formatearFecha(factura.fechaEmision)}`, margenX + 99, y + 12);
    doc.text(`Autorización: ${this.formatearFecha(factura.fechaAutorizacion)}`, margenX + 99, y + 18);
    doc.text(`No. Aut.: ${factura.numeroAutorizacion.slice(0, 22)}...`, margenX + 99, y + 24);

    // Clave de acceso
    y += 33;
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(margenX, y, anchoUtil, 11, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('CLAVE DE ACCESO:', margenX + 3, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.text(factura.claveAcceso, margenX + 36, y + 7);

    // Datos del cliente
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('DATOS DEL CLIENTE', margenX, y);

    y += 3;
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margenX, y, anchoUtil, 21, 2, 2, 'S');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Cliente: ${factura.nombreCliente}`, margenX + 3, y + 6);
    doc.text(`Identificación: ${factura.identificacionCliente}`, margenX + 115, y + 6);
    doc.text(`Forma de Pago: ${factura.formaPago}`, margenX + 3, y + 12);
    if (factura.correoCliente) {
      doc.text(`Correo: ${factura.correoCliente}`, margenX + 115, y + 12);
    }
    if (factura.direccionCliente) {
      doc.text(`Dirección: ${factura.direccionCliente}`, margenX + 3, y + 18);
    }

    // Encabezado tabla de detalle
    y += 28;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('DETALLE DE FACTURA', margenX, y);

    y += 3;
    doc.setFillColor(30, 58, 138); // Azul corporativo
    doc.rect(margenX, y, anchoUtil, 7, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8.5);
    const cabeceraY = y + 4.8;
    doc.text('Código', margenX + 2, cabeceraY);
    doc.text('Descripción', margenX + 26, cabeceraY);
    doc.text('Cant.', margenX + 122, cabeceraY, { align: 'right' });
    doc.text('P. Unit.', margenX + 148, cabeceraY, { align: 'right' });
    doc.text('Subtotal', margenX + anchoUtil - 2, cabeceraY, { align: 'right' });

    // Filas de detalle
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'normal');
    y += 7;

    (factura.detalles || []).forEach((item, index) => {
      y += 6;
      if (y > 250) {
        doc.addPage();
        y = 18;
      }
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margenX, y - 4, anchoUtil, 6, 'F');
      }
      doc.text(item.codigoProducto, margenX + 2, y);
      doc.text(item.descripcion.slice(0, 44), margenX + 26, y);
      doc.text(Number(item.cantidad).toFixed(2), margenX + 122, y, { align: 'right' });
      doc.text(`$${Number(item.precioUnitario).toFixed(2)}`, margenX + 148, y, { align: 'right' });
      doc.text(`$${Number(item.subtotalItem).toFixed(2)}`, margenX + anchoUtil - 2, y, { align: 'right' });
    });

    // Caja de totales
    y += 10;
    if (y > 240) {
      doc.addPage();
      y = 18;
    }

    const cajaTotalesX = margenX + 112;
    const cajaTotalesAncho = 70;
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(cajaTotalesX, y, cajaTotalesAncho, 28, 2, 2, 'S');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', cajaTotalesX + 3, y + 6);
    doc.text(`$${Number(factura.subtotal).toFixed(2)}`, cajaTotalesX + cajaTotalesAncho - 3, y + 6, { align: 'right' });

    doc.text('Descuento:', cajaTotalesX + 3, y + 11.5);
    doc.text(`$${Number(factura.descuento).toFixed(2)}`, cajaTotalesX + cajaTotalesAncho - 3, y + 11.5, { align: 'right' });

    doc.text('IVA:', cajaTotalesX + 3, y + 17);
    doc.text(`$${Number(factura.iva).toFixed(2)}`, cajaTotalesX + cajaTotalesAncho - 3, y + 17, { align: 'right' });

    doc.setDrawColor(148, 163, 184);
    doc.line(cajaTotalesX + 3, y + 19.5, cajaTotalesX + cajaTotalesAncho - 3, y + 19.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('TOTAL:', cajaTotalesX + 3, y + 25);
    doc.text(`$${Number(factura.total).toFixed(2)}`, cajaTotalesX + cajaTotalesAncho - 3, y + 25, { align: 'right' });

    doc.save(`RIDE_${factura.numeroComprobante}.pdf`);
  }

  private formatearFecha(fechaIso: string): string {
    const fecha = new Date(fechaIso);
    return Number.isNaN(fecha.getTime()) ? fechaIso : fecha.toLocaleString('es-EC');
  }
}
