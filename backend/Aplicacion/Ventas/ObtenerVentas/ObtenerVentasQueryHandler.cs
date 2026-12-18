using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Ventas.ObtenerVentas;

public sealed class ObtenerVentasQueryHandler(IRepositorioVenta repositorio) : IQueryHandler<ObtenerVentasQuery, IReadOnlyCollection<VentaDto>>
{
    public async Task<Result<IReadOnlyCollection<VentaDto>>> Handle(ObtenerVentasQuery q, CancellationToken ct = default)
    {
        var ventas = await repositorio.ObtenerTodasAsync(q.UsuarioId, q.IncluirCanceladas, ct);
        return Result<IReadOnlyCollection<VentaDto>>.Exito(ventas.Select(VentaDto.Desde).ToArray());
    }
}
