using Api.Comun;
using Aplicacion.Comun.CQRS;
using Aplicacion.Proveedores.ActualizarProveedor;
using Aplicacion.Proveedores.CambiarEstadoProveedor;
using Aplicacion.Proveedores.CrearProveedor;
using Aplicacion.Proveedores.EliminarProveedor;
using Aplicacion.Proveedores.ObtenerProveedores;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

/// <summary>CU-08 Gestionar proveedores.</summary>
[ApiController]
[Route("api/proveedores")]
[Authorize]
public sealed class ProveedoresController : ControllerBase
{
    [HttpGet]
    public async Task<IResult> ObtenerTodos([FromQuery] bool? incluirInactivos, IQueryHandler<ObtenerProveedoresQuery, IReadOnlyCollection<ProveedorDto>> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new ObtenerProveedoresQuery(incluirInactivos ?? true), ct);
        return result.EsExitoso ? Results.Ok(result.Valor) : result.ARespuestaError();
    }

    [HttpPost]
    public async Task<IResult> Crear(CrearProveedorCommand command, ICommandHandler<CrearProveedorCommand, Guid> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command, ct);
        return result.EsExitoso ? Results.Created($"/api/proveedores/{result.Valor}", new { Id = result.Valor }) : result.ARespuestaError();
    }

    [HttpPut("{id:guid}")]
    public async Task<IResult> Actualizar(Guid id, ActualizarProveedorCommand command, ICommandHandler<ActualizarProveedorCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command with { Id = id }, ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }

    [Authorize(Roles = Roles.Administrador)]
    [HttpPatch("{id:guid}/estado")]
    public async Task<IResult> CambiarEstado(Guid id, CambiarEstadoProveedorCommand command, ICommandHandler<CambiarEstadoProveedorCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command with { Id = id }, ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }

    [Authorize(Roles = Roles.Administrador)]
    [HttpDelete("{id:guid}")]
    public async Task<IResult> Eliminar(Guid id, ICommandHandler<EliminarProveedorCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new EliminarProveedorCommand(id), ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }
}
