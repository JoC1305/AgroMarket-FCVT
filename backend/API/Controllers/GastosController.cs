using Api.Comun;
using Aplicacion.Comun.CQRS;
using Aplicacion.Gastos.ActualizarGasto;
using Aplicacion.Gastos.EliminarGasto;
using Aplicacion.Gastos.ObtenerGastos;
using Aplicacion.Gastos.RegistrarGasto;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

/// <summary>Gastos operativos usados en los reportes financieros (solo administrador).</summary>
[ApiController]
[Route("api/gastos")]
[Authorize(Roles = Roles.Administrador)]
public sealed class GastosController : ControllerBase
{
    [HttpGet]
    public async Task<IResult> ObtenerTodos([FromQuery] DateTime? desde, [FromQuery] DateTime? hasta, IQueryHandler<ObtenerGastosQuery, IReadOnlyCollection<GastoDto>> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new ObtenerGastosQuery(desde, hasta), ct);
        return result.EsExitoso ? Results.Ok(result.Valor) : result.ARespuestaError();
    }

    [HttpPost]
    public async Task<IResult> Registrar(RegistrarGastoCommand command, ICommandHandler<RegistrarGastoCommand, Guid> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command with { UsuarioId = User.ObtenerUsuarioId() }, ct);
        return result.EsExitoso ? Results.Created($"/api/gastos/{result.Valor}", new { Id = result.Valor }) : result.ARespuestaError();
    }

    [HttpPut("{id:guid}")]
    public async Task<IResult> Actualizar(Guid id, ActualizarGastoCommand command, ICommandHandler<ActualizarGastoCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command with { Id = id }, ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IResult> Eliminar(Guid id, ICommandHandler<EliminarGastoCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new EliminarGastoCommand(id), ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }
}
