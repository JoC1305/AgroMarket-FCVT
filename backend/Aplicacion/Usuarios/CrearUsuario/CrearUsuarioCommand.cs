using Dominio.Entidades.Usuarios;

namespace Aplicacion.Usuarios.CrearUsuario;

public sealed record CrearUsuarioCommand(
    string Nombre,
    string Email,
    string Contrasena,
    RolUsuario Rol,
    string? Cedula = null,
    string? Telefono = null
);
