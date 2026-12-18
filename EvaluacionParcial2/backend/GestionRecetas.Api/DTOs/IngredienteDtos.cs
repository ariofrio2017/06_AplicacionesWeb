namespace GestionRecetas.Api.DTOs;

public record IngredienteDto(
    int IngredienteId,
    string Nombre,
    decimal Cantidad,
    string Unidad,
    decimal Calorias
);

public record CrearIngredienteSolicitud(
    string Nombre,
    decimal Cantidad,
    string Unidad,
    decimal Calorias
);