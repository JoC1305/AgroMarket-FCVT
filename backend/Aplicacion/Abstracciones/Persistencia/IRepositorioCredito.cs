using Dominio.Entidades.Creditos;

namespace Aplicacion.Abstracciones.Persistencia;

public interface IRepositorioCredito
{
    Task AgregarAsync(Credito credito, CancellationToken cancellationToken = default);

    Task<Credito?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task<IReadOnlyCollection<Credito>> ObtenerTodosAsync(CancellationToken cancellationToken = default);

    Task<bool> ExisteParaVentaAsync(Guid ventaId, CancellationToken cancellationToken = default);
}
