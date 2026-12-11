using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FacturacionApi.Models
{
    [Table("FacturaDetalles")]
    public class FacturaDetalle
    {
        [Key]
        public int Id { get; set; }

        public int FacturaId { get; set; }

        [Required, StringLength(30)]
        public string CodigoProducto { get; set; } = string.Empty;

        [Required, StringLength(200)]
        public string Descripcion { get; set; } = string.Empty;

        [Column(TypeName = "decimal(12,2)")]
        public decimal Cantidad { get; set; }

        [Column(TypeName = "decimal(12,2)")]
        public decimal PrecioUnitario { get; set; }

        [Column(TypeName = "decimal(12,2)")]
        public decimal SubtotalItem { get; set; }
    }
}