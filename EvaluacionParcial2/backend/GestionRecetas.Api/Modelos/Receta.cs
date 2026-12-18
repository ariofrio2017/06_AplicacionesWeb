namespace GestionRecetas.Api.Modelos;

public class Receta
{
    public int RecetaId { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Descripcion { get; set; }
    public int TiempoPreparacion { get; set; }
    public string Dificultad { get; set; } = "Media";

    public ICollection<RecetaIngrediente> RecetaIngredientes { get; set; } = new List<RecetaIngrediente>();
}