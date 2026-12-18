using GestionRecetas.Api.Datos;
using GestionRecetas.Api.DTOs;
using GestionRecetas.Api.Modelos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GestionRecetas.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class IngredientesController : ControllerBase
{
    private readonly ContextoRecetasDb _contexto;

    public IngredientesController(ContextoRecetasDb contexto) => _contexto = contexto;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<IngredienteDto>>> ObtenerTodos()
    {
        var lista = await _contexto.Ingredientes
            .OrderBy(i => i.Nombre)
            .Select(i => new IngredienteDto(i.IngredienteId, i.Nombre, i.Cantidad, i.Unidad, i.Calorias))
            .ToListAsync();
        return Ok(lista);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<IngredienteDto>> ObtenerPorId(int id)
    {
        var ing = await _contexto.Ingredientes.FindAsync(id);
        if (ing is null) return NotFound(new { mensaje = "Ingrediente no encontrado." });
        return Ok(new IngredienteDto(ing.IngredienteId, ing.Nombre, ing.Cantidad, ing.Unidad, ing.Calorias));
    }

    [HttpPost]
    public async Task<ActionResult<IngredienteDto>> Crear(CrearIngredienteSolicitud solicitud)
    {
        if (await _contexto.Ingredientes.AnyAsync(i => i.Nombre == solicitud.Nombre))
            return Conflict(new { mensaje = "Ya existe un ingrediente con ese nombre." });

        var nuevo = new Ingrediente
        {
            Nombre = solicitud.Nombre.Trim(),
            Cantidad = solicitud.Cantidad,
            Unidad = solicitud.Unidad.Trim(),
            Calorias = solicitud.Calorias
        };

        _contexto.Ingredientes.Add(nuevo);
        await _contexto.SaveChangesAsync();

        var dto = new IngredienteDto(nuevo.IngredienteId, nuevo.Nombre, nuevo.Cantidad, nuevo.Unidad, nuevo.Calorias);
        return CreatedAtAction(nameof(ObtenerPorId), new { id = nuevo.IngredienteId }, dto);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Actualizar(int id, CrearIngredienteSolicitud solicitud)
    {
        var ing = await _contexto.Ingredientes.FindAsync(id);
        if (ing is null) return NotFound(new { mensaje = "Ingrediente no encontrado." });

        ing.Nombre = solicitud.Nombre.Trim();
        ing.Cantidad = solicitud.Cantidad;
        ing.Unidad = solicitud.Unidad.Trim();
        ing.Calorias = solicitud.Calorias;

        await _contexto.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Eliminar(int id)
    {
        var ing = await _contexto.Ingredientes.FindAsync(id);
        if (ing is null) return NotFound(new { mensaje = "Ingrediente no encontrado." });

        if (await _contexto.RecetaIngredientes.AnyAsync(ri => ri.IngredienteId == id))
            return BadRequest(new { mensaje = "No se puede eliminar un ingrediente asociado a recetas." });

        _contexto.Ingredientes.Remove(ing);
        await _contexto.SaveChangesAsync();
        return NoContent();
    }
}