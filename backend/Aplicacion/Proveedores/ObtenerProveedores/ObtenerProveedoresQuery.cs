using Dominio.Entidades.Proveedores;

namespace Aplicacion.Proveedores.ObtenerProveedores;

public sealed record ObtenerProveedoresQuery(bool IncluirInactivos = true);

public sealed record ProveedorDto(
    Guid Id,
    string Ruc,
    string Nombre,
    string Telefono,
    string Correo,
    IReadOnlyCollection<string> Suministros,
    bool Activo
)
{
    public static ProveedorDto Desde(Proveedor x) => new(x.Id, x.Ruc, x.Nombre, x.Telefono, x.Correo, x.Suministros.ToArray(), x.Activo);
}
