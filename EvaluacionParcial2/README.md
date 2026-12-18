# EvaluacionParcial2 — Sistema de Recetas

Aplicación web dividida en backend (.NET 10 + Entity Framework Core + SQL Server) y frontend (Angular standalone) con vistas de Inicio, Recetas e Ingredientes.


## Ejecución local
## Configure appsettings.json con cadena de conexión correcta

1. **Base de datos:** ejecutar los scripts de `baseDatos/` en SQL Server.
2. **Backend:**
   ```bash
   cd backend/GestionRecetas.Api
   dotnet restore
   dotnet run

**Frontend:**
cd frontend/gestion-recetas-web
npm install
ng serve