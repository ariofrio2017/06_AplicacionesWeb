# Tarea Semana 7 - Menú de Facturas y Generación de RIDE en PDF

En este proyecto desarrollé un módulo de consulta de facturas donde se listan los comprobantes registrados en base de datos y desde cada 
fila se puede generar y descargar el RIDE en formato PDF con sus datos principales.

## ¿Qué contiene el proyecto?

- **`FacturacionApi/`**: Backend desarrollado en **C# (.NET 9)** con **Entity Framework Core** conectado a **SQL Server** (`FacturacionWeb`). Expone el endpoint `GET /api/facturas` para listar las facturas junto con su detalle y forma de pago.
- **`FacturacionFront/`**: Frontend desarrollado en **Angular** que consume el servicio REST para mostrar la tabla de facturas y utiliza la librería **jsPDF** para armar y descargar el documento PDF del RIDE.
- **`BD.sql`**: Script de creación de las tablas `Facturas` y `FacturaDetalles` junto con registros de prueba.

## Tecnologías utilizadas

- **Base de datos:** SQL Server
- **Backend:** C# / ASP.NET Core Web API (.NET 9) y Entity Framework Core
- **Frontend:** Angular, TypeScript, HTML y CSS
- **Generación de PDF:** jsPDF

## Cómo ejecutarlo

1. **Base de datos:** Ejecutar el script SQL en SQL Server para crear la base `FacturacionWeb`, las tablas `Facturas` y `FacturaDetalles`, e insertar los datos de prueba.
2. **Backend:** Abrir la carpeta `FacturacionApi`, revisar la cadena de conexión en `appsettings.json` y ejecutar:
   ```bash
   dotnet run
3. **Backend:** Abrir la carpeta FacturacionFront, instalar dependencias y levantar el servidor de Angular:
npm install
ng serve -o

