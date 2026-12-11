using FacturacionApi.Data;
using FacturacionApi.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FacturacionApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FacturasController : ControllerBase
    {
        private readonly ContextoFacturacion _contexto;

        public FacturasController(ContextoFacturacion contexto)
        {
            _contexto = contexto;
        }

        // GET: api/facturas
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Factura>>> ObtenerTodas()
        {
            var facturas = await _contexto.Facturas
                .Include(f => f.Detalles)
                .OrderByDescending(f => f.FechaEmision)
                .ToListAsync();

            return Ok(facturas);
        }

        // GET: api/facturas/1
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Factura>> ObtenerPorId(int id)
        {
            var factura = await _contexto.Facturas
                .Include(f => f.Detalles)
                .FirstOrDefaultAsync(f => f.Id == id);

            if (factura is null)
            {
                return NotFound(new { mensaje = "Factura no encontrada." });
            }

            return Ok(factura);
        }
    }
}