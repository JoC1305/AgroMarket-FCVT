namespace Aplicacion.Pedidos.CrearPedido;
public sealed record CrearPedidoCommand(Guid ProveedorId, DateTime FechaEsperada);
