using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Usuarios;

namespace Aplicacion.Usuarios.EliminarUsuario;

public sealed class EliminarUsuarioCommandHandler(IRepositorioUsuario repositorio, IUnidadDeTrabajo uow) : ICommandHandler<EliminarUsuarioCommand>
{
    public async Task<Result> Handle(EliminarUsuarioCommand command, CancellationToken cancellationToken = default)
    {
        if (command.Id == command.UsuarioActualId)
        {
            return Result.Fallo(new Error("Usuario.EliminarseASiMismo", "No puede eliminar su propio usuario."));
        }

        var usuario = await repositorio.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (usuario is null) return Result.Fallo(ErroresUsuario.NoEncontrado);

        if (usuario is { Rol: RolUsuario.Administrador, Activo: true }
            && await repositorio.ContarAdministradoresActivosAsync(cancellationToken) <= 1)
        {
            return Result.Fallo(ErroresUsuario.UltimoAdministrador);
        }

        if (await repositorio.TieneVentasAsync(usuario.Id, cancellationToken))
        {
            return Result.Fallo(ErroresUsuario.TieneVentas);
        }

        repositorio.Eliminar(usuario);
        await uow.GuardarCambiosAsync(cancellationToken);
        return Result.Exito();
    }
}
