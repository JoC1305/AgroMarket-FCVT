namespace Aplicacion.Pedidos.ObtenerPedidos;
public sealed record ObtenerPedidosQuery(Guid? ProveedorId = null);
public sealed record PedidoDto(Guid Id, Guid ProveedorId, DateTime FechaCreacion, DateTime FechaEsperada, string Estado);
