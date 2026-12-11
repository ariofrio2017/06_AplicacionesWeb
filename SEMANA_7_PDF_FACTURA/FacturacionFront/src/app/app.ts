import { Component } from '@angular/core';
import { MenuFacturasComponent } from './componentes/menu-facturas/menu-facturas.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MenuFacturasComponent],
  template: `<app-menu-facturas></app-menu-facturas>`
})
export class App {}
