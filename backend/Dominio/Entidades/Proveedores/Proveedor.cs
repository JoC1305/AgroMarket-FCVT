namespace Dominio.Entidades.Proveedores;

public class Proveedor
{
    public Guid Id { get; private set; }
    public string Ruc { get; private set; } = string.Empty;
    public string Nombre { get; private set; } = null!;
    public string Telefono { get; private set; } = string.Empty;
    public string Correo { get; private set; } = string.Empty;
    public List<string> Suministros { get; private set; } = new();
    public bool Activo { get; private set; }

    private Proveedor()
    {
    }

    private Proveedor(string nombre, string? telefono, string? correo, string? ruc, IEnumerable<string>? suministros)
    {
        Id = Guid.NewGuid();
        Nombre = ValidarTextoObligatorio(nombre, nameof(nombre));
        Telefono = telefono?.Trim() ?? string.Empty;
        Correo = correo?.Trim() ?? string.Empty;
        Ruc = ruc?.Trim() ?? string.Empty;
        Suministros = LimpiarSuministros(suministros);
        Activo = true;
    }

    public static Proveedor Crear(
        string nombre,
        string? telefono = null,
        string? correo = null,
        string? ruc = null,
        IEnumerable<string>? suministros = null
    )
    {
        return new Proveedor(nombre, telefono, correo, ruc, suministros);
    }

    public void ActualizarContacto(string? telefono, string? correo)
    {
        Telefono = telefono?.Trim() ?? string.Empty;
        Correo = correo?.Trim() ?? string.Empty;
    }

    public void Actualizar(string nombre, string? telefono, string? correo)
    {
        Nombre = ValidarTextoObligatorio(nombre, nameof(nombre));
        ActualizarContacto(telefono, correo);
    }

    public void Actualizar(string nombre, string? telefono, string? correo, string? ruc, IEnumerable<string>? suministros)
    {
        Actualizar(nombre, telefono, correo);
        Ruc = ruc?.Trim() ?? string.Empty;
        Suministros = LimpiarSuministros(suministros);
    }

    public void Activar() => Activo = true;

    public void Desactivar() => Activo = false;

    private static List<string> LimpiarSuministros(IEnumerable<string>? suministros)
    {
        return (suministros ?? [])
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Select(s => s.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    private static string ValidarTextoObligatorio(string valor, string parametro)
    {
        if (string.IsNullOrWhiteSpace(valor))
        {
            throw new ArgumentException("El valor no puede estar vacio.", parametro);
        }

        return valor.Trim();
    }
}
