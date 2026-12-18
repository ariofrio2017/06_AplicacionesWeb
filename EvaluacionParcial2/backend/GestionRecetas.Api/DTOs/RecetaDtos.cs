namespace GestionRecetas.Api.DTOs;

public record IngredienteEnRecetaSolicitud(
    int IngredienteId,
    decimal CantidadUsada,
    string UnidadUsada
);

public record IngredienteEnRecetaRespuesta(
    int IngredienteId,
    string NombreIngrediente,
    decimal CantidadUsada,
    string UnidadUsada,
    decimal CaloriasBase
);

public record CrearActualizarRecetaSolicitud(
    string Nombre,
    string? Descripcion,
    int TiempoPreparacion,
    string Dificultad,
    List<IngredienteEnRecetaSolicitud> Ingredientes
);

public record RecetaRespuesta(
    int RecetaId,
    string Nombre,
    string? Descripcion,
    int TiempoPreparacion,
    string Dificultad,
    List<IngredienteEnRecetaRespuesta> Ingredientes
);