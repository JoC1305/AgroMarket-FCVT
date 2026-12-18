using Dominio.Entidades.Usuarios;

namespace Aplicacion.Usuarios.ObtenerUsuarios;

public sealed record UsuarioDto(
    Guid Id,
    string Nombre,
    string Email,
    int Rol,
    string Cedula,
    string Telefono,
    bool Activo,
    DateTime FechaCreacion,
    DateTime? UltimoAcceso
)
{
    public static UsuarioDto Desde(Usuario u) =>
        new(u.Id, u.Nombre, u.Email, (int)u.Rol, u.Cedula, u.Telefono, u.Activo, u.FechaCreacion, u.UltimoAcceso);
}
