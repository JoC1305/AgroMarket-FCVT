namespace Api.Comun;

/// <summary>Nombres de rol usados en los atributos [Authorize]. Coinciden con Dominio.Entidades.Usuarios.RolUsuario.</summary>
public static class Roles
{
    public const string Administrador = nameof(Dominio.Entidades.Usuarios.RolUsuario.Administrador);
    public const string Vendedor = nameof(Dominio.Entidades.Usuarios.RolUsuario.Vendedor);
}
