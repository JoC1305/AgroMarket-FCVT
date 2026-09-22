namespace Dominio.Entidades.Compras;

public class Compra
{
    public Guid Id { get; private set; }
    public Guid ProveedorId { get; private set; }
    public Guid PedidoId { get; private set; }
    public DateTime Fecha { get; private set; }
    public decimal Total { get; private set; }
    public EstadoCompra Estado { get; private set; }
    public ICollection<DetalleCompra> Detalles { get; private set; } = new List<DetalleCompra>();

    private Compra()
    {
    }

    private Compra(Guid proveedorId, Guid pedidoId, DateTime fecha, decimal total)
    {
        if (proveedorId == Guid.Empty)
        {
            throw new ArgumentException("El proveedor es obligatorio.", nameof(proveedorId));
        }

        if (pedidoId == Guid.Empty)
        {
            throw new ArgumentException("El pedido es obligatorio.", nameof(pedidoId));
        }

        if (total < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(total), "El total no puede ser negativo.");
        }

        Id = Guid.NewGuid();
        ProveedorId = proveedorId;
        PedidoId = pedidoId;
        Fecha = fecha == default ? DateTime.UtcNow : fecha;
        Total = total;
        Estado = EstadoCompra.Registrada;
        Detalles = new List<DetalleCompra>();
    }

    public static Compra Crear(Guid proveedorId, Guid pedidoId, decimal total, DateTime? fecha = null)
    {
        return new Compra(proveedorId, pedidoId, fecha ?? DateTime.UtcNow, total);
    }

    public static Compra Crear(Guid proveedorId, Guid pedidoId, DateTime? fecha = null)
    {
        return new Compra(proveedorId, pedidoId, fecha ?? DateTime.UtcNow, 0);
    }

    public void AgregarDetalle(Guid productoId, int cantidad, decimal precioCompra)
    {
        var detalle = DetalleCompra.Crear(Id, productoId, cantidad, precioCompra);
        Detalles.Add(detalle);
        Total += detalle.Subtotal;
    }

    public void Actualizar(Guid proveedorId, Guid pedidoId, IReadOnlyCollection<(Guid ProductoId, int Cantidad, decimal PrecioCompra)> detalles)
    {
        ValidarProveedorYPedido(proveedorId, pedidoId);
        if (Estado == EstadoCompra.Anulada)
        {
            throw new InvalidOperationException("Una compra anulada no puede modificarse.");
        }

        if (detalles.Count == 0)
        {
            throw new ArgumentException("La compra debe tener al menos un detalle.", nameof(detalles));
        }

        ProveedorId = proveedorId;
        PedidoId = pedidoId;
        Detalles.Clear();
        Total = 0;
        foreach (var detalle in detalles)
        {
            AgregarDetalle(detalle.ProductoId, detalle.Cantidad, detalle.PrecioCompra);
        }
    }

    public void Anular()
    {
        if (Estado == EstadoCompra.Anulada)
        {
            throw new InvalidOperationException("La compra ya esta anulada.");
        }

        Estado = EstadoCompra.Anulada;
    }

    private static void ValidarProveedorYPedido(Guid proveedorId, Guid pedidoId)
    {
        if (proveedorId == Guid.Empty) throw new ArgumentException("El proveedor es obligatorio.", nameof(proveedorId));
        if (pedidoId == Guid.Empty) throw new ArgumentException("El pedido es obligatorio.", nameof(pedidoId));
    }
}
