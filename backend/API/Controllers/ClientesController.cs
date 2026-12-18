using Api.Comun;
using Aplicacion.Clientes.ActualizarCliente;
using Aplicacion.Clientes.CambiarBloqueoCliente;
using Aplicacion.Clientes.CrearCliente;
using Aplicacion.Clientes.EliminarCliente;
using Aplicacion.Clientes.ObtenerCliente;
using Aplicacion.Clientes.ObtenerClientes;
using Aplicacion.Comun.CQRS;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

/// <summary>CU-09 Gestionar clientes (admin) / CU-07 y CU-08 del vendedor: buscar y registrar cliente.</summary>
[ApiController]
[Route("api/clientes")]
[Authorize]
public sealed class ClientesController : ControllerBase
{
    [HttpGet]
    public async Task<IResult> ObtenerTodos([FromQuery] string? busqueda, IQueryHandler<ObtenerClientesQuery, IReadOnlyCollection<ClienteDto>> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new ObtenerClientesQuery(busqueda), ct);
        return result.EsExitoso ? Results.Ok(result.Valor) : result.ARespuestaError();
    }

    [HttpGet("{id:guid}")]
    public async Task<IResult> ObtenerPorId(Guid id, IQueryHandler<ObtenerClienteQuery, ClienteDto> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new ObtenerClienteQuery(id), ct);
        return result.EsExitoso ? Results.Ok(result.Valor) : result.ARespuestaError();
    }

    [HttpPost]
    public async Task<IResult> Crear(CrearClienteCommand command, ICommandHandler<CrearClienteCommand, Guid> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command, ct);
        return result.EsExitoso ? Results.Created($"/api/clientes/{result.Valor}", new { Id = result.Valor }) : result.ARespuestaError();
    }

    [HttpPut("{id:guid}")]
    public async Task<IResult> Actualizar(Guid id, ActualizarClienteCommand command, ICommandHandler<ActualizarClienteCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command with { Id = id }, ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }

    [Authorize(Roles = Roles.Administrador)]
    [HttpPatch("{id:guid}/bloqueo")]
    public async Task<IResult> CambiarBloqueo(Guid id, CambiarBloqueoClienteCommand command, ICommandHandler<CambiarBloqueoClienteCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command with { Id = id }, ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }

    [Authorize(Roles = Roles.Administrador)]
    [HttpDelete("{id:guid}")]
    public async Task<IResult> Eliminar(Guid id, ICommandHandler<EliminarClienteCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new EliminarClienteCommand(id), ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }
}
