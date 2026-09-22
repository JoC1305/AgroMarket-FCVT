namespace Aplicacion.Ventas.ObtenerVentas;
public sealed record VentaDto(Guid Id, Guid UsuarioId, DateTime Fecha, decimal Total, bool? EsCredito, string MetodoPago, string Estado, IReadOnlyCollection<DetalleVentaDto> Detalles);
public sealed record DetalleVentaDto(Guid ProductoId, int Cantidad, decimal PrecioUnitario, decimal Subtotal);
