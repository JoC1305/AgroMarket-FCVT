using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Abstracciones.Seguridad;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Usuarios.ObtenerUsuarios;

namespace Aplicacion.Usuarios.IniciarSesion;

/// <summary>
/// CU-01 Iniciar sesion (administrador y vendedor).
/// Flujos alternos: 2.1 credenciales incorrectas, 2.2 usuario inactivo.
/// </summary>
public sealed class IniciarSesionCommandHandler(
    IRepositorioUsuario repositorio,
    IHasherContrasena hasher,
    IGeneradorToken generadorToken,
    IUnidadDeTrabajo uow
) : ICommandHandler<IniciarSesionCommand, SesionDto>
{
    public async Task<Result<SesionDto>> Handle(IniciarSesionCommand command, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(command.Email) || string.IsNullOrWhiteSpace(command.Contrasena))
        {
            return Result<SesionDto>.Fallo(ErroresUsuario.CredencialesInvalidas);
        }

        var usuario = await repositorio.ObtenerPorEmailAsync(command.Email, cancellationToken);
        if (usuario is null || !hasher.Verificar(command.Contrasena, usuario.HashContrasena))
        {
            return Result<SesionDto>.Fallo(ErroresUsuario.CredencialesInvalidas);
        }

        if (!usuario.Activo)
        {
            return Result<SesionDto>.Fallo(ErroresUsuario.Inactivo);
        }

        usuario.RegistrarAcceso();
        await uow.GuardarCambiosAsync(cancellationToken);

        var (token, expira) = generadorToken.Generar(usuario);
        return Result<SesionDto>.Exito(new SesionDto(token, expira, UsuarioDto.Desde(usuario)));
    }
}
