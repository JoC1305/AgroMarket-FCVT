using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
namespace Aplicacion.Proveedores.ObtenerProveedores;
public sealed class ObtenerProveedoresQueryHandler(IRepositorioProveedor repositorio) : IQueryHandler<ObtenerProveedoresQuery, IReadOnlyCollection<ProveedorDto>>
{ public async Task<Result<IReadOnlyCollection<ProveedorDto>>> Handle(ObtenerProveedoresQuery q, CancellationToken ct = default) => Result<IReadOnlyCollection<ProveedorDto>>.Exito((await repositorio.ObtenerTodosAsync(q.IncluirInactivos, ct)).Select(x => new ProveedorDto(x.Id, x.Nombre, x.Telefono, x.Correo, x.Activo)).ToArray()); }
