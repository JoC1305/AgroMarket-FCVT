namespace Aplicacion.Proveedores.ActualizarProveedor;

public sealed record ActualizarProveedorCommand(
    Guid Id,
    string Nombre,
    string? Telefono,
    string? Correo,
    string? Ruc,
    IReadOnlyCollection<string>? Suministros,
    bool? Activo = null
);
