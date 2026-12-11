using FacturacionApi.Models;
using Microsoft.EntityFrameworkCore;

namespace FacturacionApi.Data
{
    public class ContextoFacturacion : DbContext
    {
        public ContextoFacturacion(DbContextOptions<ContextoFacturacion> opciones) : base(opciones)
        {
        }

        public DbSet<Factura> Facturas => Set<Factura>();
        public DbSet<FacturaDetalle> FacturaDetalles => Set<FacturaDetalle>();
    }
}