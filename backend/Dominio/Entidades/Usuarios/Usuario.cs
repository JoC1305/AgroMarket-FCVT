namespace Dominio.Entidades.Usuarios;

public class Usuario
{
    public Guid Id { get; private set; }
    public string Nombre { get; private set; } = null!;
    public string Email { get; private set; } = null!;
    public string HashContrasena { get; private set; } = null!;
    public RolUsuario Rol { get; private set; }
    public string Cedula { get; private set; } = string.Empty;
    public string Telefono { get; private set; } = string.Empty;
    public bool Activo { get; private set; }
    public DateTime FechaCreacion { get; private set; }
    public DateTime? UltimoAcceso { get; private set; }

    private Usuario()
    {
    }

    private Usuario(string nombre, string email, string hashContrasena, RolUsuario rol, string? cedula, string? telefono)
    {
        if (string.IsNullOrWhiteSpace(hashContrasena))
        {
            throw new ArgumentException("La contrasena no puede estar vacia.", nameof(hashContrasena));
        }

        ValidarRol(rol);

        Id = Guid.NewGuid();
        Nombre = ValidarTexto(nombre, "El nombre no puede estar vacio.", nameof(nombre));
        Email = ValidarTexto(email, "El email no puede estar vacio.", nameof(email)).ToLowerInvariant();
        HashContrasena = hashContrasena;
        Rol = rol;
        Cedula = cedula?.Trim() ?? string.Empty;
        Telefono = telefono?.Trim() ?? string.Empty;
        Activo = true;
        FechaCreacion = DateTime.UtcNow;
    }

    public static Usuario Crear(
        string nombre,
        string email,
        string hashContrasena,
        RolUsuario rol,
        string? cedula = null,
        string? telefono = null
    )
    {
        return new Usuario(nombre, email, hashContrasena, rol, cedula, telefono);
    }

    public void Actualizar(string nombre, string email, RolUsuario rol, string? cedula, string? telefono, bool activo)
    {
        ValidarRol(rol);
        Nombre = ValidarTexto(nombre, "El nombre no puede estar vacio.", nameof(nombre));
        Email = ValidarTexto(email, "El email no puede estar vacio.", nameof(email)).ToLowerInvariant();
        Rol = rol;
        Cedula = cedula?.Trim() ?? string.Empty;
        Telefono = telefono?.Trim() ?? string.Empty;
        Activo = activo;
    }

    public void CambiarRol(RolUsuario rol)
    {
        ValidarRol(rol);
        Rol = rol;
    }

    public void CambiarContrasena(string hashContrasena)
    {
        if (string.IsNullOrWhiteSpace(hashContrasena))
        {
            throw new ArgumentException("La contrasena no puede estar vacia.", nameof(hashContrasena));
        }

        HashContrasena = hashContrasena;
    }

    public void Activar() => Activo = true;

    public void Desactivar() => Activo = false;

    public void RegistrarAcceso(DateTime? fecha = null) => UltimoAcceso = fecha ?? DateTime.UtcNow;

    private static void ValidarRol(RolUsuario rol)
    {
        if (!Enum.IsDefined(typeof(RolUsuario), rol))
        {
            throw new ArgumentException("El rol proporcionado no es valido.", nameof(rol));
        }
    }

    private static string ValidarTexto(string valor, string mensaje, string parametro)
    {
        if (string.IsNullOrWhiteSpace(valor))
        {
            throw new ArgumentException(mensaje, parametro);
        }

        return valor.Trim();
    }
}
