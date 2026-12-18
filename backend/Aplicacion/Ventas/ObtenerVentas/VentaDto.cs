using Dominio.Entidades.Ventas;

namespace Aplicacion.Ventas.ObtenerVentas;

public sealed record VentaDto(
    Guid Id,
    string NumeroFactura,
    Guid UsuarioId,
    Guid? ClienteId,
    DateTime Fecha,
    decimal Total,
    bool? EsCredito,
    string MetodoPago,
    string Estado,
    IReadOnlyCollection<DetalleVentaDto> Detalles
)
{
    public static VentaDto Desde(Venta venta) => new(
        venta.Id,
        venta.NumeroFactura,
        venta.UsuarioId,
        venta.ClienteId,
        venta.Fecha,
        venta.Total,
        venta.EsCredito,
        venta.MetodoPago.ToString(),
        venta.Estado.ToString(),
        venta.Detalles.Select(d => new DetalleVentaDto(d.Id, d.VentaId, d.ProductoId, d.Cantidad, d.PrecioUnitario, d.Subtotal)).ToArray()
    );
}

public sealed record DetalleVentaDto(Guid Id, Guid VentaId, Guid ProductoId, int Cantidad, decimal PrecioUnitario, decimal Subtotal);
