using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Proveedores.ObtenerProveedores;

public sealed class ObtenerProveedoresQueryHandler(IRepositorioProveedor repositorio) : IQueryHandler<ObtenerProveedoresQuery, IReadOnlyCollection<ProveedorDto>>
{
    public async Task<Result<IReadOnlyCollection<ProveedorDto>>> Handle(ObtenerProveedoresQuery q, CancellationToken ct = default)
    {
        var proveedores = await repositorio.ObtenerTodosAsync(q.IncluirInactivos, ct);
        return Result<IReadOnlyCollection<ProveedorDto>>.Exito(proveedores.Select(ProveedorDto.Desde).ToArray());
    }
}
