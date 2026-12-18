using GestionRecetas.Api.Modelos;
using Microsoft.EntityFrameworkCore;

namespace GestionRecetas.Api.Datos;

public class ContextoRecetasDb : DbContext
{
    public ContextoRecetasDb(DbContextOptions<ContextoRecetasDb> options) : base(options)
    {
    }

    public DbSet<Receta> Recetas => Set<Receta>();
    public DbSet<Ingrediente> Ingredientes => Set<Ingrediente>();
    public DbSet<RecetaIngrediente> RecetaIngredientes => Set<RecetaIngrediente>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Receta>(entity =>
        {
            entity.ToTable("Recetas");
            entity.HasKey(r => r.RecetaId);
            entity.Property(r => r.RecetaId).HasColumnName("receta_id");
            entity.Property(r => r.Nombre).HasColumnName("nombre").HasMaxLength(150).IsRequired();
            entity.Property(r => r.Descripcion).HasColumnName("descripcion");
            entity.Property(r => r.TiempoPreparacion).HasColumnName("tiempo_preparacion").IsRequired();
            entity.Property(r => r.Dificultad).HasColumnName("dificultad").HasMaxLength(30).IsRequired();
        });

        modelBuilder.Entity<Ingrediente>(entity =>
        {
            entity.ToTable("Ingredientes");
            entity.HasKey(i => i.IngredienteId);
            entity.Property(i => i.IngredienteId).HasColumnName("ingrediente_id");
            entity.Property(i => i.Nombre).HasColumnName("nombre").HasMaxLength(120).IsRequired();
            entity.Property(i => i.Cantidad).HasColumnName("cantidad").HasColumnType("decimal(10,2)").IsRequired();
            entity.Property(i => i.Unidad).HasColumnName("unidad").HasMaxLength(30).IsRequired();
            entity.Property(i => i.Calorias).HasColumnName("calorias").HasColumnType("decimal(10,2)").IsRequired();
        });

        modelBuilder.Entity<RecetaIngrediente>(entity =>
        {
            entity.ToTable("RecetaIngredientes");
            entity.HasKey(ri => new { ri.RecetaId, ri.IngredienteId });

            entity.Property(ri => ri.RecetaId).HasColumnName("receta_id");
            entity.Property(ri => ri.IngredienteId).HasColumnName("ingrediente_id");
            entity.Property(ri => ri.CantidadUsada).HasColumnName("cantidad_usada").HasColumnType("decimal(10,2)").IsRequired();
            entity.Property(ri => ri.UnidadUsada).HasColumnName("unidad_usada").HasMaxLength(30).IsRequired();

            entity.HasOne(ri => ri.Receta)
                .WithMany(r => r.RecetaIngredientes)
                .HasForeignKey(ri => ri.RecetaId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(ri => ri.Ingrediente)
                .WithMany(i => i.RecetaIngredientes)
                .HasForeignKey(ri => ri.IngredienteId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}