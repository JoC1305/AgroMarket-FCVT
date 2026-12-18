namespace Dominio.Entidades.Clientes;

public class Cliente
{
    public Guid Id { get; private set; }

    public string Cedula { get; private set; } = null!;

    public string Nombre { get; private set; } = null!;

    public string Telefono { get; private set; } = string.Empty;

    public string Correo { get; private set; } = string.Empty;

    public DateTime FechaRegistro { get; private set; }

    public bool Bloqueado { get; private set; }

    private Cliente()
    {
    }

    private Cliente(string cedula, string nombre, string? telefono, string? correo)
    {
        Id = Guid.NewGuid();
        Cedula = ValidarTextoObligatorio(cedula, nameof(cedula));
        Nombre = ValidarTextoObligatorio(nombre, nameof(nombre));
        Telefono = telefono?.Trim() ?? string.Empty;
        Correo = correo?.Trim() ?? string.Empty;
        FechaRegistro = DateTime.UtcNow;
        Bloqueado = false;
    }

    public static Cliente Crear(string cedula, string nombre, string? telefono = null, string? correo = null)
    {
        return new Cliente(cedula, nombre, telefono, correo);
    }

    public void Actualizar(string cedula, string nombre, string? telefono, string? correo)
    {
        Cedula = ValidarTextoObligatorio(cedula, nameof(cedula));
        Nombre = ValidarTextoObligatorio(nombre, nameof(nombre));
        ActualizarContacto(telefono, correo);
    }

    public void ActualizarContacto(string? telefono, string? correo)
    {
        Telefono = telefono?.Trim() ?? string.Empty;
        Correo = correo?.Trim() ?? string.Empty;
    }

    public void Bloquear() => Bloqueado = true;

    public void Desbloquear() => Bloqueado = false;

    private static string ValidarTextoObligatorio(string valor, string parametro)
    {
        if (string.IsNullOrWhiteSpace(valor))
        {
            throw new ArgumentException("El valor no puede estar vacio.", parametro);
        }

        return valor.Trim();
    }
}
