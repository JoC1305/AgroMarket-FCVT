using Aplicacion.Usuarios.ObtenerUsuarios;

namespace Aplicacion.Usuarios.IniciarSesion;

public sealed record IniciarSesionCommand(string Email, string Contrasena);

public sealed record SesionDto(string Token, DateTime Expira, UsuarioDto Usuario);
