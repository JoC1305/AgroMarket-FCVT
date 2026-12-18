using Dominio.Entidades.Clientes;

namespace Aplicacion.Abstracciones.Persistencia;

public interface IRepositorioCliente
{
    Task AgregarAsync(Cliente cliente, CancellationToken cancellationToken = default);

    Task<Cliente?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task<Cliente?> ObtenerPorCedulaAsync(string cedula, CancellationToken cancellationToken = default);

    Task<IReadOnlyCollection<Cliente>> ObtenerTodosAsync(string? busqueda, CancellationToken cancellationToken = default);

    Task<bool> ExisteOtroConCedulaAsync(string cedula, Guid? excluirId, CancellationToken cancellationToken = default);

    Task<bool> TieneMovimientosAsync(Guid clienteId, CancellationToken cancellationToken = default);

    void Eliminar(Cliente cliente);
}
