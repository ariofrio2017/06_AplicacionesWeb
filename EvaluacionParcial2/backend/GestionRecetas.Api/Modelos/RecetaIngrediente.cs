namespace GestionRecetas.Api.Modelos;

public class RecetaIngrediente
{
    public int RecetaId { get; set; }
    public Receta Receta { get; set; } = null!;
    public int IngredienteId { get; set; }
    public Ingrediente Ingrediente { get; set; } = null!;
    public decimal CantidadUsada { get; set; }
    public string UnidadUsada { get; set; } = string.Empty;
}