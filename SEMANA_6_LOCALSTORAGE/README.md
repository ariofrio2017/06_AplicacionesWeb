Login con Angular y .NET (Semana 6)
Login hecho con Angular en el frontend y .NET Web API en el backend. El nombre de usuario se guarda en localStorage solo para mostrarlo en la interfaz, mientras que la sesión se valida en el servidor mediante cookies.

Qué incluye
Backend en backend/LoginApi con controladores, modelos y validación de credenciales.

Frontend en frontend/login-app con login, guard, interceptor con withCredentials y panel protegido.

Cómo ejecutarlo
Backend:
cd backend/LoginApi
dotnet run
Se levanta en http://localhost:5051.

Frontend:
cd frontend/login-app
npm install
ng serve -o
Se levanta en http://localhost:4200.

Usuarios de prueba
Admin: andy.admin / Admin123!

Usuario: operador.naval / User123!