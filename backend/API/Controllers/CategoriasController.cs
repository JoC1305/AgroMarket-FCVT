using Aplicacion.Categorias.CrearCategoria;
using Aplicacion.Categorias.ObtenerCategorias;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Api.Comun;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Authorize]
[Route("api/categorias")]
public sealed class CategoriasController : ControllerBase
{
    [Authorize(Roles = Roles.Administrador)]
    [HttpPost]
    public async Task<IResult> Crear(
        CrearCategoriaCommand command,
        ICommandHandler<CrearCategoriaCommand, Guid> handler,
        CancellationToken cancellationToken
    )
    {
        var result = await handler.Handle(command, cancellationToken);

        return result.EsExitoso
            ? Results.Created($"/api/categorias/{result.Valor}", new { Id = result.Valor })
            : CrearRespuestaError(result);
    }

    [HttpGet]
    public async Task<IResult> ObtenerTodas(
        IQueryHandler<ObtenerCategoriasQuery, IReadOnlyCollection<CategoriaDto>> handler,
        CancellationToken cancellationToken
    )
    {
        var result = await handler.Handle(new ObtenerCategoriasQuery(), cancellationToken);

        return result.EsExitoso ? Results.Ok(result.Valor) : CrearRespuestaError(result);
    }

    private static IResult CrearRespuestaError(Result result) => result.ARespuestaError();
}
