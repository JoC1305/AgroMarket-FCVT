using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Usuarios.ObtenerUsuarios;

public sealed class ObtenerUsuariosQueryHandler(IRepositorioUsuario repositorio) : IQueryHandler<ObtenerUsuariosQuery, IReadOnlyCollection<UsuarioDto>>
{
    public async Task<Result<IReadOnlyCollection<UsuarioDto>>> Handle(ObtenerUsuariosQuery query, CancellationToken cancellationToken = default)
    {
        var usuarios = await repositorio.ObtenerTodosAsync(cancellationToken);
        return Result<IReadOnlyCollection<UsuarioDto>>.Exito(usuarios.Select(UsuarioDto.Desde).ToArray());
    }
}
