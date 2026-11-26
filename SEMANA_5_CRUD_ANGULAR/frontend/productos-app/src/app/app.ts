import { Component } from '@angular/core';
import { Navbar } from './componentes/navbar/navbar';
import { Footer } from './componentes/footer/footer';
import { ProductosComponent } from './views/productos/productos';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Navbar, Footer, ProductosComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
