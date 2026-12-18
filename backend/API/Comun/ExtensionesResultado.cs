using Aplicacion.Comun.Resultados;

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
}
