using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Compras.RegistrarCompra;
using Aplicacion.Compras.ObtenerCompras;
using Aplicacion.Compras.ObtenerCompra;
using Aplicacion.Compras.ActualizarCompra;
using Aplicacion.Compras.EliminarCompra;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/compras")]
public sealed class ComprasController : ControllerBase
{
    [HttpPost]
    public async Task<IResult> Registrar(
        RegistrarCompraCommand command,
        ICommandHandler<RegistrarCompraCommand, Guid> handler,
        CancellationToken cancellationToken
    )
    {
        var result = await handler.Handle(command, cancellationToken);

        return result.EsExitoso
            ? Results.Created($"/api/compras/{result.Valor}", new { Id = result.Valor })
            : CrearRespuestaError(result);
    }

    [HttpGet]
    public async Task<IResult> ObtenerTodas([FromQuery] Guid? proveedorId, [FromQuery] bool incluirAnuladas, IQueryHandler<ObtenerComprasQuery, IReadOnlyCollection<CompraDto>> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(new ObtenerComprasQuery(proveedorId, incluirAnuladas), cancellationToken);
        return result.EsExitoso ? Results.Ok(result.Valor) : CrearRespuestaError(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IResult> ObtenerPorId(Guid id, IQueryHandler<ObtenerCompraQuery, CompraDto> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(new ObtenerCompraQuery(id), cancellationToken);
        return result.EsExitoso ? Results.Ok(result.Valor) : Results.NotFound(new { result.Error.Codigo, result.Error.Mensaje });
    }

    [HttpPut("{id:guid}")]
    public async Task<IResult> Actualizar(Guid id, ActualizarCompraCommand command, ICommandHandler<ActualizarCompraCommand> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(command with { Id = id }, cancellationToken);
        return result.EsExitoso ? Results.NoContent() : CrearRespuestaError(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IResult> Eliminar(Guid id, ICommandHandler<EliminarCompraCommand> handler, CancellationToken cancellationToken)
    {
        var result = await handler.Handle(new EliminarCompraCommand(id), cancellationToken);
        return result.EsExitoso ? Results.NoContent() : CrearRespuestaError(result);
    }

    private static IResult CrearRespuestaError(Result result)
    {
        return Results.BadRequest(new { result.Error.Codigo, result.Error.Mensaje });
    }
}
