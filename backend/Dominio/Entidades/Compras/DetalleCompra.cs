namespace Dominio.Entidades.Compras;

public class DetalleCompra
{
    public Guid Id { get; private set; }

    public Guid CompraId { get; private set; }

    /// <summary>
    /// Puede ser nulo cuando el producto todavia no esta registrado en el inventario.
    /// </summary>
    public Guid? ProductoId { get; private set; }

    public string NombreProducto { get; private set; } = string.Empty;

    public string CodigoBarras { get; private set; } = string.Empty;

    public int Cantidad { get; private set; }

    public decimal PrecioCompra { get; private set; }

    public decimal Subtotal => Cantidad * PrecioCompra;

    private DetalleCompra()
    {
    }

    private DetalleCompra(Guid compraId, Guid? productoId, string? nombreProducto, string? codigoBarras, int cantidad, decimal precioCompra)
    {
        if (compraId == Guid.Empty)
        {
            throw new ArgumentException("La compra es obligatoria.", nameof(compraId));
        }

        if ((productoId is null || productoId == Guid.Empty) && string.IsNullOrWhiteSpace(nombreProducto))
        {
            throw new ArgumentException("El detalle debe indicar un producto o el nombre del producto.", nameof(productoId));
        }

        if (cantidad <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(cantidad), "La cantidad debe ser mayor que cero.");
        }

        if (precioCompra <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(precioCompra), "El precio de compra debe ser mayor que cero.");
        }

        Id = Guid.NewGuid();
        CompraId = compraId;
        ProductoId = productoId == Guid.Empty ? null : productoId;
        NombreProducto = nombreProducto?.Trim() ?? string.Empty;
        CodigoBarras = codigoBarras?.Trim() ?? string.Empty;
        Cantidad = cantidad;
        PrecioCompra = precioCompra;
    }

    public static DetalleCompra Crear(
        Guid compraId,
        Guid? productoId,
        int cantidad,
        decimal precioCompra,
        string? nombreProducto = null,
        string? codigoBarras = null
    )
    {
        return new DetalleCompra(compraId, productoId, nombreProducto, codigoBarras, cantidad, precioCompra);
    }

    public void AsignarProducto(Guid productoId)
    {
        if (productoId == Guid.Empty)
        {
            throw new ArgumentException("El producto es obligatorio.", nameof(productoId));
        }

        ProductoId = productoId;
    }
}
