using Dominio.Entidades.Usuarios;

namespace Aplicacion.Usuarios.ActualizarUsuario;

/// <summary>Si <see cref="Contrasena"/> viene vacia se conserva la actual.</summary>
public sealed record ActualizarUsuarioCommand(
    Guid Id,
    string Nombre,
    string Email,
    RolUsuario Rol,
    string? Cedula,
    string? Telefono,
    bool Activo,
    string? Contrasena = null
);
