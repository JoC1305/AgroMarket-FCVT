using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Abstracciones.Seguridad;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Usuarios.CrearUsuario;
using Dominio.Entidades.Usuarios;

namespace Aplicacion.Usuarios.ActualizarUsuario;

public sealed class ActualizarUsuarioCommandHandler(IRepositorioUsuario repositorio, IHasherContrasena hasher, IUnidadDeTrabajo uow) : ICommandHandler<ActualizarUsuarioCommand>
{
    public async Task<Result> Handle(ActualizarUsuarioCommand command, CancellationToken cancellationToken = default)
    {
        var usuario = await repositorio.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (usuario is null) return Result.Fallo(ErroresUsuario.NoEncontrado);
        if (!string.IsNullOrWhiteSpace(command.Email) && await repositorio.ExisteOtroConEmailAsync(command.Email, command.Id, cancellationToken))
        {
            return Result.Fallo(ErroresUsuario.EmailDuplicado);
        }

        var dejaDeSerAdminActivo = usuario is { Rol: RolUsuario.Administrador, Activo: true }
            && (command.Rol != RolUsuario.Administrador || !command.Activo);
        if (dejaDeSerAdminActivo && await repositorio.ContarAdministradoresActivosAsync(cancellationToken) <= 1)
        {
            return Result.Fallo(ErroresUsuario.UltimoAdministrador);
        }

        if (!string.IsNullOrEmpty(command.Contrasena) && command.Contrasena.Length < CrearUsuarioCommandHandler.LongitudMinimaContrasena)
        {
            return Result.Fallo(ErroresUsuario.ContrasenaCorta);
        }

        try
        {
            usuario.Actualizar(command.Nombre, command.Email, command.Rol, command.Cedula, command.Telefono, command.Activo);
            if (!string.IsNullOrEmpty(command.Contrasena))
            {
                usuario.CambiarContrasena(hasher.Hash(command.Contrasena));
            }

            await uow.GuardarCambiosAsync(cancellationToken);
            return Result.Exito();
        }
        catch (ArgumentException ex)
        {
            return Result.Fallo(ErroresUsuario.DatosInvalidos(ex.Message));
        }
    }
}
