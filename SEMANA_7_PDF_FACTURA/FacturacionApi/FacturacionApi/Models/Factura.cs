using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FacturacionApi.Models
{
    [Table("Facturas")]
    public class Factura
    {
        [Key]
        public int Id { get; set; }

        [Required, StringLength(20)]
        public string NumeroComprobante { get; set; } = string.Empty;

        [Required, StringLength(49)]
        public string ClaveAcceso { get; set; } = string.Empty;

        public DateTime FechaEmision { get; set; }

        [Required, StringLength(25)]
        public string EstadoAutorizacion { get; set; } = "AUTORIZADO";

        [Required, StringLength(49)]
        public string NumeroAutorizacion { get; set; } = string.Empty;

        public DateTime FechaAutorizacion { get; set; }

        [Required, StringLength(13)]
        public string RucEmisor { get; set; } = string.Empty;

        [Required, StringLength(150)]
        public string RazonSocialEmisor { get; set; } = string.Empty;

        [Required, StringLength(200)]
        public string DireccionEmisor { get; set; } = string.Empty;

        [Required, StringLength(20)]
        public string IdentificacionCliente { get; set; } = string.Empty;

        [Required, StringLength(150)]
        public string NombreCliente { get; set; } = string.Empty;

        [StringLength(120)]
        public string? CorreoCliente { get; set; }

        [StringLength(200)]
        public string? DireccionCliente { get; set; }

        [Required, StringLength(60)]
        public string FormaPago { get; set; } = string.Empty;

        [Column(TypeName = "decimal(12,2)")]
        public decimal Subtotal { get; set; }

        [Column(TypeName = "decimal(12,2)")]
        public decimal Descuento { get; set; }

        [Column(TypeName = "decimal(12,2)")]
        public decimal Iva { get; set; }

        [Column(TypeName = "decimal(12,2)")]
        public decimal Total { get; set; }

        public List<FacturaDetalle> Detalles { get; set; } = new();
    }
}