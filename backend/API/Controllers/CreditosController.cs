using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Creditos.ObtenerCreditos;
using Aplicacion.Creditos.RegistrarCredito;
using Aplicacion.Creditos.RegistrarPagoCredito;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/creditos")]
public sealed class CreditosController : ControllerBase
{
    [HttpPost]
    public async Task<IResult> Registrar(
        RegistrarCreditoCommand command,
        ICommandHandler<RegistrarCreditoCommand, Guid> handler,
        CancellationToken cancellationToken
    )
    {
        var result = await handler.Handle(command, cancellationToken);

        return result.EsExitoso
            ? Results.Created($"/api/creditos/{result.Valor}", new { Id = result.Valor })
            : CrearRespuestaError(result);
    }

    [HttpPost("{creditoId:guid}/pagos")]
    public async Task<IResult> RegistrarPago(
        Guid creditoId,
        RegistrarPagoCreditoRequest request,
        ICommandHandler<RegistrarPagoCreditoCommand> handler,
        CancellationToken cancellationToken
    )
    {
        var command = new RegistrarPagoCreditoCommand(
            creditoId,
            request.Monto,
            request.MetodoPago,
            request.CuentaCajaBancoId,
            request.CuentaClientesPorCobrarId,
            request.Observacion
        );

        var result = await handler.Handle(command, cancellationToken);

        return result.EsExitoso ? Results.NoContent() : CrearRespuestaError(result);
    }

    [HttpGet]
    public async Task<IResult> ObtenerTodos(
        IQueryHandler<ObtenerCreditosQuery, IReadOnlyCollection<CreditoDto>> handler,
        CancellationToken cancellationToken
    )
    {
        var result = await handler.Handle(new ObtenerCreditosQuery(), cancellationToken);

        return result.EsExitoso ? Results.Ok(result.Valor) : CrearRespuestaError(result);
    }

    private static IResult CrearRespuestaError(Result result)
    {
        return Results.BadRequest(new { result.Error.Codigo, result.Error.Mensaje });
    }
}
