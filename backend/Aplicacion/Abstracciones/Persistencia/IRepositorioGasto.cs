using Dominio.Entidades.Gastos;

namespace Aplicacion.Abstracciones.Persistencia;

public interface IRepositorioGasto
{
    Task AgregarAsync(Gasto gasto, CancellationToken cancellationToken = default);

    Task<Gasto?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task<IReadOnlyCollection<Gasto>> ObtenerTodosAsync(DateTime? desde, DateTime? hasta, CancellationToken cancellationToken = default);

    void Eliminar(Gasto gasto);
}
