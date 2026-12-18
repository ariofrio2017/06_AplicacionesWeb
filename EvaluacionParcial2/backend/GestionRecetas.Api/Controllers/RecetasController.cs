using GestionRecetas.Api.Datos;
using GestionRecetas.Api.DTOs;
using GestionRecetas.Api.Modelos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;


namespace GestionRecetas.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RecetasController : ControllerBase
{
    private readonly ContextoRecetasDb _contexto;

    public RecetasController(ContextoRecetasDb contexto) => _contexto = contexto;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<RecetaRespuesta>>> ObtenerTodas()
    {
        var recetas = await _contexto.Recetas
            .Include(r => r.RecetaIngredientes).ThenInclude(ri => ri.Ingrediente)
            .OrderBy(r => r.Nombre)
            .ToListAsync();

        return Ok(recetas.Select(MapearRespuesta));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RecetaRespuesta>> ObtenerPorId(int id)
    {
        var receta = await _contexto.Recetas
            .Include(r => r.RecetaIngredientes).ThenInclude(ri => ri.Ingrediente)
            .FirstOrDefaultAsync(r => r.RecetaId == id);

        if (receta is null) return NotFound(new { mensaje = "Receta no encontrada." });
        return Ok(MapearRespuesta(receta));
    }

    [HttpPost]
    public async Task<ActionResult<RecetaRespuesta>> Crear(CrearActualizarRecetaSolicitud solicitud)
    {
        var ids = solicitud.Ingredientes.Select(i => i.IngredienteId).Distinct().ToList();
        var existentes = await _contexto.Ingredientes
            .Where(i => ids.Contains(i.IngredienteId))
            .Select(i => i.IngredienteId)
            .ToListAsync();

        if (existentes.Count != ids.Count)
            return BadRequest(new { mensaje = "Uno o más ingredientes no existen." });

        var receta = new Receta
        {
            Nombre = solicitud.Nombre.Trim(),
            Descripcion = solicitud.Descripcion?.Trim(),
            TiempoPreparacion = solicitud.TiempoPreparacion,
            Dificultad = solicitud.Dificultad.Trim(),
            RecetaIngredientes = solicitud.Ingredientes
                .DistinctBy(i => i.IngredienteId)
                .Select(i => new RecetaIngrediente
                {
                    IngredienteId = i.IngredienteId,
                    CantidadUsada = i.CantidadUsada,
                    UnidadUsada = i.UnidadUsada.Trim()
                }).ToList()
        };

        _contexto.Recetas.Add(receta);
        await _contexto.SaveChangesAsync();

        await _contexto.Entry(receta).Collection(r => r.RecetaIngredientes).Query().Include(ri => ri.Ingrediente).LoadAsync();
        return CreatedAtAction(nameof(ObtenerPorId), new { id = receta.RecetaId }, MapearRespuesta(receta));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(int id, CrearActualizarRecetaSolicitud solicitud)
    {
        var receta = await _contexto.Recetas
            .Include(r => r.RecetaIngredientes)
            .FirstOrDefaultAsync(r => r.RecetaId == id);

        if (receta is null) return NotFound(new { mensaje = "Receta no encontrada." });

        receta.Nombre = solicitud.Nombre.Trim();
        receta.Descripcion = solicitud.Descripcion?.Trim();
        receta.TiempoPreparacion = solicitud.TiempoPreparacion;
        receta.Dificultad = solicitud.Dificultad.Trim();

        receta.RecetaIngredientes.Clear();
        foreach (var item in solicitud.Ingredientes.DistinctBy(i => i.IngredienteId))
        {
            receta.RecetaIngredientes.Add(new RecetaIngrediente
            {
                IngredienteId = item.IngredienteId,
                CantidadUsada = item.CantidadUsada,
                UnidadUsada = item.UnidadUsada.Trim()
            });
        }

        await _contexto.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var receta = await _contexto.Recetas.FindAsync(id);
        if (receta is null) return NotFound(new { mensaje = "Receta no encontrada." });

        _contexto.Recetas.Remove(receta);
        await _contexto.SaveChangesAsync();
        return NoContent();
    }

    private static RecetaRespuesta MapearRespuesta(Receta r) =>
        new(
            r.RecetaId,
            r.Nombre,
            r.Descripcion,
            r.TiempoPreparacion,
            r.Dificultad,
            r.RecetaIngredientes.Select(ri => new IngredienteEnRecetaRespuesta(
                ri.IngredienteId,
                ri.Ingrediente.Nombre,
                ri.CantidadUsada,
                ri.UnidadUsada,
                ri.Ingrediente.Calorias
            )).ToList()
        );
}