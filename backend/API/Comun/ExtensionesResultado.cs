using System.Security.Claims;
using Aplicacion.Comun.Resultados;
using Microsoft.IdentityModel.JsonWebTokens;

namespace Api.Comun;

public static class ExtensionesResultado
{
    /// <summary>Convierte un error de la capa de aplicacion en la respuesta HTTP adecuada.</summary>
    public static IResult ARespuestaError(this Result result)
    {
        var cuerpo = new { result.Error.Codigo, result.Error.Mensaje };
        return result.Error.Codigo.EndsWith(".NoEncontrado", StringComparison.Ordinal)
            || result.Error.Codigo.EndsWith(".NoEncontrada", StringComparison.Ordinal)
            ? Results.NotFound(cuerpo)
            : Results.BadRequest(cuerpo);
    }

    public static Guid ObtenerUsuarioId(this ClaimsPrincipal usuario)
    {
        var valor = usuario.FindFirstValue(JwtRegisteredClaimNames.Sub) ?? usuario.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(valor, out var id) ? id : Guid.Empty;
    }
}
