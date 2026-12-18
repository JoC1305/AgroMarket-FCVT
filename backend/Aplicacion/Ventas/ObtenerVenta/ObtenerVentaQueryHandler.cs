using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Ventas.ObtenerVentas;

namespace Aplicacion.Ventas.ObtenerVenta;

public sealed class ObtenerVentaQueryHandler(IRepositorioVenta repositorio) : IQueryHandler<ObtenerVentaQuery, VentaDto>
{
    public async Task<Result<VentaDto>> Handle(ObtenerVentaQuery query, CancellationToken ct = default)
    {
        var venta = await repositorio.ObtenerPorIdAsync(query.Id, ct);
        return venta is null
            ? Result<VentaDto>.Fallo(new Error("Venta.NoEncontrada", "La venta indicada no existe."))
            : Result<VentaDto>.Exito(VentaDto.Desde(venta));
    }
}
