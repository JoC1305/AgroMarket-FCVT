using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Clientes.ObtenerClientes;

public sealed class ObtenerClientesQueryHandler(IRepositorioCliente repositorio) : IQueryHandler<ObtenerClientesQuery, IReadOnlyCollection<ClienteDto>>
{
    public async Task<Result<IReadOnlyCollection<ClienteDto>>> Handle(ObtenerClientesQuery query, CancellationToken cancellationToken = default)
    {
        var clientes = await repositorio.ObtenerTodosAsync(query.Busqueda, cancellationToken);
        return Result<IReadOnlyCollection<ClienteDto>>.Exito(clientes.Select(ClienteDto.Desde).ToArray());
    }
}
