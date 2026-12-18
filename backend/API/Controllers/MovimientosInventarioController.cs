using Api.Comun;
using Aplicacion.Comun.CQRS;
using Aplicacion.Inventario.ObtenerMovimientos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

/// <summary>Kardex de inventario: entradas, salidas y ajustes por producto.</summary>
[ApiController]
[Route("api/movimientos-inventario")]
[Authorize]
public sealed class MovimientosInventarioController : ControllerBase
{
    [HttpGet]
    public async Task<IResult> ObtenerTodos([FromQuery] Guid? productoId, IQueryHandler<ObtenerMovimientosQuery, IReadOnlyCollection<MovimientoInventarioDto>> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new ObtenerMovimientosQuery(productoId), ct);
        return result.EsExitoso ? Results.Ok(result.Valor) : result.ARespuestaError();
    }
}
