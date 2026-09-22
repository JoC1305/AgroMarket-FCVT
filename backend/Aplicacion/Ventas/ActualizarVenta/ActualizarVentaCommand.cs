using Dominio.Entidades.Ventas;
namespace Aplicacion.Ventas.ActualizarVenta;
public sealed record ActualizarVentaCommand(Guid Id, MetodoPago MetodoPago, bool? EsCredito, IReadOnlyCollection<DetalleActualizarVentaCommand> Detalles);
public sealed record DetalleActualizarVentaCommand(Guid ProductoId, int Cantidad, decimal PrecioUnitario);
