namespace Aplicacion.Proveedores.CrearProveedor;

public sealed record CrearProveedorCommand(
    string Nombre,
    string? Telefono,
    string? Correo,
    string? Ruc = null,
    IReadOnlyCollection<string>? Suministros = null
);
