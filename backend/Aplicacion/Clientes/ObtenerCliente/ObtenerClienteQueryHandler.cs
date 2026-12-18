using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Clientes.ObtenerClientes;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Clientes.ObtenerCliente;

public sealed class ObtenerClienteQueryHandler(IRepositorioCliente repositorio) : IQueryHandler<ObtenerClienteQuery, ClienteDto>
{
    public async Task<Result<ClienteDto>> Handle(ObtenerClienteQuery query, CancellationToken cancellationToken = default)
    {
        var cliente = await repositorio.ObtenerPorIdAsync(query.Id, cancellationToken);
        return cliente is null
            ? Result<ClienteDto>.Fallo(ErroresCliente.NoEncontrado)
            : Result<ClienteDto>.Exito(ClienteDto.Desde(cliente));
    }
}
