using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Ventas.RegistrarVenta;
using Aplicacion.Ventas.ObtenerVentas;
using Aplicacion.Ventas.ActualizarVenta;
using Aplicacion.Ventas.CambiarEstadoVenta;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/ventas")]
public sealed class VentasController : ControllerBase
{
    [HttpPost]
    public async Task<IResult> Registrar(
        RegistrarVentaCommand command,
        ICommandHandler<RegistrarVentaCommand, Guid> handler,
        CancellationToken cancellationToken
    )
    {
        var result = await handler.Handle(command, cancellationToken);

        return result.EsExitoso
            ? Results.Created($"/api/ventas/{result.Valor}", new { Id = result.Valor })
            : CrearRespuestaError(result);
    }

    [HttpGet]
    public async Task<IResult> ObtenerTodas([FromQuery] Guid? usuarioId, [FromQuery] bool incluirCanceladas, IQueryHandler<ObtenerVentasQuery, IReadOnlyCollection<VentaDto>> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(new ObtenerVentasQuery(usuarioId, incluirCanceladas), cancellationToken);
        return result.EsExitoso ? Results.Ok(result.Valor) : CrearRespuestaError(result);
    }

    [HttpPut("{id:guid}")]
    public async Task<IResult> Actualizar(Guid id, ActualizarVentaCommand command, ICommandHandler<ActualizarVentaCommand> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(command with { Id = id }, cancellationToken);
        return result.EsExitoso ? Results.NoContent() : CrearRespuestaError(result);
    }

    [HttpPatch("{id:guid}/estado")]
    public async Task<IResult> CambiarEstado(Guid id, CambiarEstadoVentaCommand command, ICommandHandler<CambiarEstadoVentaCommand> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(command with { Id = id }, cancellationToken);
        return result.EsExitoso ? Results.NoContent() : CrearRespuestaError(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IResult> Eliminar(Guid id, ICommandHandler<CambiarEstadoVentaCommand> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(new CambiarEstadoVentaCommand(id, Dominio.Entidades.Ventas.EstadoVenta.Cancelada), cancellationToken);
        return result.EsExitoso ? Results.NoContent() : CrearRespuestaError(result);
    }

    private static IResult CrearRespuestaError(Result result)
    {
        return Results.BadRequest(new { result.Error.Codigo, result.Error.Mensaje });
    }
}
