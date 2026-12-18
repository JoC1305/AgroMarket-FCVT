using Api.Comun;
using Aplicacion.Comun.CQRS;
using Aplicacion.Usuarios.IniciarSesion;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    /// <summary>CU-01 Iniciar sesion. Devuelve el token JWT y los datos del usuario.</summary>
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IResult> IniciarSesion(
        IniciarSesionCommand command,
        ICommandHandler<IniciarSesionCommand, SesionDto> handler,
        CancellationToken cancellationToken
    )
    {
        var result = await handler.Handle(command, cancellationToken);
        if (result.EsExitoso)
        {
            return Results.Ok(result.Valor);
        }

        return Results.Json(new { result.Error.Codigo, result.Error.Mensaje }, statusCode: StatusCodes.Status401Unauthorized);
    }
}
