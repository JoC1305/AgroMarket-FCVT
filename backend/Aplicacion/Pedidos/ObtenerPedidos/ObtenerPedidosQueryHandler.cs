using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
namespace Aplicacion.Pedidos.ObtenerPedidos;
public sealed class ObtenerPedidosQueryHandler(IRepositorioPedido repositorio) : IQueryHandler<ObtenerPedidosQuery, IReadOnlyCollection<PedidoDto>>
{ public async Task<Result<IReadOnlyCollection<PedidoDto>>> Handle(ObtenerPedidosQuery q, CancellationToken ct = default) => Result<IReadOnlyCollection<PedidoDto>>.Exito((await repositorio.ObtenerTodosAsync(q.ProveedorId, ct)).Select(x => new PedidoDto(x.Id, x.ProveedorId, x.FechaCreacion, x.FechaEsperada, x.Estado.ToString())).ToArray()); }
