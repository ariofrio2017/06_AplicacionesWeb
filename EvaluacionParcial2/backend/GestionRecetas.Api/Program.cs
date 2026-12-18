using GestionRecetas.Api.Datos;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddDbContext<ContextoRecetasDb>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("ConexionRecetasDb")));

builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirAngular", policy =>
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();
app.UseCors("PermitirAngular");
app.MapControllers();
app.Run();