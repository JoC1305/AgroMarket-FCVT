using Dominio.Entidades.Categoria;
using Dominio.Entidades.Clientes;
using Dominio.Entidades.Compras;
using Dominio.Entidades.Contabilidad;
using Dominio.Entidades.Creditos;
using Dominio.Entidades.Gastos;
using Dominio.Entidades.Inventario;
using Dominio.Entidades.Ventas;
using Dominio.Entidades.Proveedores;
using Dominio.Entidades.Usuarios;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia;

public sealed class ContextoDb : DbContext
{
    public ContextoDb(DbContextOptions<ContextoDb> options)
        : base(options)
    {
    }

    public DbSet<Categoria> Categorias => Set<Categoria>();

    public DbSet<Producto> Productos => Set<Producto>();

    public DbSet<MovimientoInventario> MovimientosInventario => Set<MovimientoInventario>();

    public DbSet<Venta> Ventas => Set<Venta>();

    public DbSet<DetalleVenta> DetallesVenta => Set<DetalleVenta>();

    public DbSet<Compra> Compras => Set<Compra>();

    public DbSet<DetalleCompra> DetallesCompra => Set<DetalleCompra>();
    public DbSet<Proveedor> Proveedores => Set<Proveedor>();
    public DbSet<Pedido> Pedidos => Set<Pedido>();

    public DbSet<Credito> Creditos => Set<Credito>();

    public DbSet<PagoCredito> PagosCredito => Set<PagoCredito>();

    public DbSet<AsientoContable> AsientosContables => Set<AsientoContable>();

    public DbSet<DetalleAsiento> DetallesAsiento => Set<DetalleAsiento>();

    public DbSet<CuentaContable> CuentasContables => Set<CuentaContable>();

    public DbSet<Usuario> Usuarios => Set<Usuario>();

    public DbSet<Cliente> Clientes => Set<Cliente>();

    public DbSet<Gasto> Gastos => Set<Gasto>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Categoria>(entity =>
        {
            entity.ToTable("Categorias");
            entity.HasKey(categoria => categoria.Id);
            entity.Property(categoria => categoria.Nombre).HasMaxLength(120).IsRequired();
            entity.Property(categoria => categoria.Descripcion).HasMaxLength(500);
        });

        modelBuilder.Entity<Producto>(entity =>
        {
            entity.ToTable("Productos");
            entity.HasKey(producto => producto.Id);
            entity.Property(producto => producto.Codigo_Barras).HasColumnName("CodigoBarras").HasMaxLength(80).IsRequired();
            entity.HasIndex(producto => producto.Codigo_Barras).IsUnique();
            entity.Property(producto => producto.Nombre).HasMaxLength(160).IsRequired();
            entity.Property(producto => producto.Descripcion).HasMaxLength(500);
            entity.Property(producto => producto.PrecioCompra).HasPrecision(12, 2);
            entity.Property(producto => producto.PrecioVenta).HasPrecision(12, 2);
            entity.Ignore(producto => producto.Ganancia);
            entity.HasOne<Categoria>().WithMany().HasForeignKey(producto => producto.IdCategoria).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<MovimientoInventario>(entity =>
        {
            entity.ToTable("MovimientosInventario");
            entity.HasKey(movimiento => movimiento.Id);
            entity.Property(movimiento => movimiento.Tipo).HasConversion<string>().HasMaxLength(20);
            entity.Property(movimiento => movimiento.Observacion).HasMaxLength(500);
            entity.HasOne<Producto>().WithMany().HasForeignKey(movimiento => movimiento.ProductoId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Venta>(entity =>
        {
            entity.ToTable("Ventas");
            entity.HasKey(venta => venta.Id);
            entity.Ignore(venta => venta.EventosDominio);
            entity.Property(venta => venta.Total).HasPrecision(12, 2);
            entity.Property(venta => venta.MetodoPago).HasConversion<string>().HasMaxLength(40);
            entity.Property(venta => venta.Estado).HasConversion<string>().HasMaxLength(20);
            entity.Property(venta => venta.NumeroFactura).HasMaxLength(40);
            entity.HasIndex(venta => venta.NumeroFactura);
            entity.HasOne<Cliente>().WithMany().HasForeignKey(venta => venta.ClienteId).OnDelete(DeleteBehavior.Restrict);
            entity.HasMany(venta => venta.Detalles).WithOne().HasForeignKey(detalle => detalle.VentaId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DetalleVenta>(entity =>
        {
            entity.ToTable("DetallesVenta");
            entity.HasKey(detalle => detalle.Id);
            entity.Property(detalle => detalle.PrecioUnitario).HasPrecision(12, 2);
            entity.Ignore(detalle => detalle.Subtotal);
            entity.HasOne<Producto>().WithMany().HasForeignKey(detalle => detalle.ProductoId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Compra>(entity =>
        {
            entity.ToTable("Compras");
            entity.HasKey(compra => compra.Id);
            entity.Property(compra => compra.Total).HasPrecision(12, 2);
            entity.Property(compra => compra.Estado).HasConversion<string>().HasMaxLength(20);
            entity.HasOne<Proveedor>().WithMany().HasForeignKey(compra => compra.ProveedorId).OnDelete(DeleteBehavior.Restrict);
            entity.HasMany(compra => compra.Detalles).WithOne().HasForeignKey(detalle => detalle.CompraId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Proveedor>(entity =>
        {
            entity.ToTable("Proveedores");
            entity.HasKey(proveedor => proveedor.Id);
            entity.Property(proveedor => proveedor.Nombre).HasMaxLength(160).IsRequired();
            entity.Property(proveedor => proveedor.Telefono).HasMaxLength(40);
            entity.Property(proveedor => proveedor.Correo).HasMaxLength(160);
            entity.Property(proveedor => proveedor.Ruc).HasMaxLength(20);
            entity.Property(proveedor => proveedor.Suministros).HasDefaultValueSql("'{}'");
        });

        modelBuilder.Entity<Pedido>(entity =>
        {
            entity.ToTable("Pedidos");
            entity.HasKey(pedido => pedido.Id);
            entity.Property(pedido => pedido.Estado).HasConversion<string>().HasMaxLength(20);
            entity.HasOne<Proveedor>().WithMany().HasForeignKey(pedido => pedido.ProveedorId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<DetalleCompra>(entity =>
        {
            entity.ToTable("DetallesCompra");
            entity.HasKey(detalle => detalle.Id);
            entity.Property(detalle => detalle.PrecioCompra).HasPrecision(12, 2);
            entity.Property(detalle => detalle.NombreProducto).HasMaxLength(160);
            entity.Property(detalle => detalle.CodigoBarras).HasMaxLength(80);
            entity.Ignore(detalle => detalle.Subtotal);
            entity.HasOne<Producto>().WithMany().HasForeignKey(detalle => detalle.ProductoId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Credito>(entity =>
        {
            entity.ToTable("Creditos");
            entity.HasKey(credito => credito.Id);
            entity.Property(credito => credito.MontoOriginal).HasPrecision(12, 2);
            entity.Property(credito => credito.SaldoPendiente).HasPrecision(12, 2);
            entity.Property(credito => credito.Estado).HasConversion<string>().HasMaxLength(20);
            entity.HasIndex(credito => credito.VentaId).IsUnique();
            entity.Ignore(credito => credito.TienePagos);
            entity.HasMany(credito => credito.Pagos).WithOne().HasForeignKey(pago => pago.CreditoId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PagoCredito>(entity =>
        {
            entity.ToTable("PagosCredito");
            entity.HasKey(pago => pago.Id);
            entity.Property(pago => pago.Monto).HasPrecision(12, 2);
            entity.Property(pago => pago.MetodoPago).HasConversion<string>().HasMaxLength(40);
            entity.Property(pago => pago.Observacion).HasMaxLength(500);
        });

        modelBuilder.Entity<AsientoContable>(entity =>
        {
            entity.ToTable("AsientosContables");
            entity.HasKey(asiento => asiento.Id);
            entity.Property(asiento => asiento.Descripcion).HasMaxLength(500).IsRequired();
            entity.HasMany(asiento => asiento.Detalles).WithOne().HasForeignKey(detalle => detalle.AsientoContableId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<DetalleAsiento>(entity =>
        {
            entity.ToTable("DetallesAsiento");
            entity.HasKey(detalle => detalle.Id);
            entity.Property(detalle => detalle.Debe).HasPrecision(12, 2);
            entity.Property(detalle => detalle.Haber).HasPrecision(12, 2);
        });

        modelBuilder.Entity<CuentaContable>(entity =>
        {
            entity.ToTable("CuentasContables");
            entity.HasKey(cuenta => cuenta.Id);
            entity.Property(cuenta => cuenta.Codigo).HasMaxLength(20).IsRequired();
            entity.HasIndex(cuenta => cuenta.Codigo).IsUnique();
            entity.Property(cuenta => cuenta.Nombre).HasMaxLength(120).IsRequired();
            entity.Property(cuenta => cuenta.Tipo).HasConversion<string>().HasMaxLength(20);
            entity.HasData(CuentasPredeterminadas.Todas.Select(cuenta => new
            {
                cuenta.Id,
                cuenta.Codigo,
                cuenta.Nombre,
                cuenta.Tipo,
            }));
        });

        // Los identificadores (Guid) se generan en el dominio. Sin esto EF trataria como "modificadas"
        // las entidades hijas nuevas (detalles de venta/compra, pagos de credito) y fallaria al guardarlas.
        foreach (var tipoEntidad in modelBuilder.Model.GetEntityTypes())
        {
            var clave = tipoEntidad.FindPrimaryKey();
            if (clave is { Properties.Count: 1 } && clave.Properties[0].ClrType == typeof(Guid))
            {
                clave.Properties[0].ValueGenerated = Microsoft.EntityFrameworkCore.Metadata.ValueGenerated.Never;
            }
        }

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.ToTable("Usuarios");
            entity.HasKey(usuario => usuario.Id);
            entity.Property(usuario => usuario.Nombre).HasMaxLength(120).IsRequired();
            entity.Property(usuario => usuario.Email).HasMaxLength(160).IsRequired();
            entity.HasIndex(usuario => usuario.Email).IsUnique();
            entity.Property(usuario => usuario.HashContrasena).HasMaxLength(300).IsRequired();
            entity.Property(usuario => usuario.Cedula).HasMaxLength(20);
            entity.Property(usuario => usuario.Telefono).HasMaxLength(40);
        });

        modelBuilder.Entity<Cliente>(entity =>
        {
            entity.ToTable("Clientes");
            entity.HasKey(cliente => cliente.Id);
            entity.Property(cliente => cliente.Cedula).HasMaxLength(20).IsRequired();
            entity.HasIndex(cliente => cliente.Cedula).IsUnique();
            entity.Property(cliente => cliente.Nombre).HasMaxLength(160).IsRequired();
            entity.Property(cliente => cliente.Telefono).HasMaxLength(40);
            entity.Property(cliente => cliente.Correo).HasMaxLength(160);
        });

        modelBuilder.Entity<Gasto>(entity =>
        {
            entity.ToTable("Gastos");
            entity.HasKey(gasto => gasto.Id);
            entity.Property(gasto => gasto.Descripcion).HasMaxLength(300).IsRequired();
            entity.Property(gasto => gasto.Monto).HasPrecision(12, 2);
            entity.Property(gasto => gasto.Categoria).HasConversion<string>().HasMaxLength(20);
        });
    }
}
