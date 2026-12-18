using Aplicacion.Comun.Resultados;

namespace Aplicacion.Usuarios;

internal static class ErroresUsuario
{
    public static readonly Error NoEncontrado = new("Usuario.NoEncontrado", "El usuario indicado no existe.");
    public static readonly Error EmailDuplicado = new("Usuario.EmailDuplicado", "Ya existe un usuario con ese correo.");
    public static readonly Error CredencialesInvalidas = new("Usuario.CredencialesInvalidas", "Correo o contraseña incorrectos.");
    public static readonly Error Inactivo = new("Usuario.Inactivo", "El usuario está inactivo. Contacte al administrador.");
    public static readonly Error UltimoAdministrador = new("Usuario.UltimoAdministrador", "Debe existir al menos un administrador activo.");
    public static readonly Error ContrasenaCorta = new("Usuario.ContrasenaInvalida", "La contraseña debe tener al menos 6 caracteres.");
    public static readonly Error TieneVentas = new("Usuario.TieneVentas", "El usuario tiene ventas registradas; puede desactivarlo en lugar de eliminarlo.");

    public static Error DatosInvalidos(string mensaje) => new("Usuario.DatosInvalidos", mensaje);
}
