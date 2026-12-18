using Api.Comun;
using Aplicacion.Comun.CQRS;
using Aplicacion.Usuarios.ActualizarUsuario;
using Aplicacion.Usuarios.CrearUsuario;
using Aplicacion.Usuarios.EliminarUsuario;
using Aplicacion.Usuarios.ObtenerUsuarios;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

/// <summary>CU-03 Gestionar usuarios (solo administrador).</summary>
[ApiController]
[Route("api/usuarios")]
[Authorize(Roles = Roles.Administrador)]
public sealed class UsuariosController : ControllerBase
{
    [HttpGet]
    public async Task<IResult> ObtenerTodos(IQueryHandler<ObtenerUsuariosQuery, IReadOnlyCollection<UsuarioDto>> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new ObtenerUsuariosQuery(), ct);
        return result.EsExitoso ? Results.Ok(result.Valor) : result.ARespuestaError();
    }

    [HttpPost]
    public async Task<IResult> Crear(CrearUsuarioCommand command, ICommandHandler<CrearUsuarioCommand, Guid> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command, ct);
        return result.EsExitoso ? Results.Created($"/api/usuarios/{result.Valor}", new { Id = result.Valor }) : result.ARespuestaError();
    }

    [HttpPut("{id:guid}")]
    public async Task<IResult> Actualizar(Guid id, ActualizarUsuarioCommand command, ICommandHandler<ActualizarUsuarioCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(command with { Id = id }, ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IResult> Eliminar(Guid id, ICommandHandler<EliminarUsuarioCommand> handler, CancellationToken ct)
    {
        var result = await handler.Handle(new EliminarUsuarioCommand(id, User.ObtenerUsuarioId()), ct);
        return result.EsExitoso ? Results.NoContent() : result.ARespuestaError();
    }
}
