namespace Aplicacion.Proveedores.ObtenerProveedores;
public sealed record ObtenerProveedoresQuery(bool IncluirInactivos = false);
public sealed record ProveedorDto(Guid Id, string Nombre, string Telefono, string Correo, bool Activo);
