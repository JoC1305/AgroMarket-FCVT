using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Abstracciones.Seguridad;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Usuarios;

namespace Aplicacion.Usuarios.CrearUsuario;

/// <summary>CU-03 Gestionar usuarios: alta de usuario (flujo alterno 2.1 datos invalidos o usuario duplicado).</summary>
public sealed class CrearUsuarioCommandHandler(IRepositorioUsuario repositorio, IHasherContrasena hasher, IUnidadDeTrabajo uow) : ICommandHandler<CrearUsuarioCommand, Guid>
{
    public const int LongitudMinimaContrasena = 6;

    public async Task<Result<Guid>> Handle(CrearUsuarioCommand command, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(command.Contrasena) || command.Contrasena.Length < LongitudMinimaContrasena)
        {
            return Result<Guid>.Fallo(ErroresUsuario.ContrasenaCorta);
        }

        if (!string.IsNullOrWhiteSpace(command.Email) && await repositorio.ExisteOtroConEmailAsync(command.Email, null, cancellationToken))
        {
            return Result<Guid>.Fallo(ErroresUsuario.EmailDuplicado);
        }

        try
        {
            var usuario = Usuario.Crear(command.Nombre, command.Email, hasher.Hash(command.Contrasena), command.Rol, command.Cedula, command.Telefono);
            await repositorio.AgregarAsync(usuario, cancellationToken);
            await uow.GuardarCambiosAsync(cancellationToken);
            return Result<Guid>.Exito(usuario.Id);
        }
        catch (ArgumentException ex)
        {
            return Result<Guid>.Fallo(ErroresUsuario.DatosInvalidos(ex.Message));
        }
    }
}
