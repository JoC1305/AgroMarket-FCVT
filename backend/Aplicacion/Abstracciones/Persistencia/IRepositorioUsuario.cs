using Dominio.Entidades.Usuarios;

namespace Aplicacion.Abstracciones.Persistencia;

public interface IRepositorioUsuario
{
    Task AgregarAsync(Usuario usuario, CancellationToken cancellationToken = default);

    Task<Usuario?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task<Usuario?> ObtenerPorEmailAsync(string email, CancellationToken cancellationToken = default);

    Task<IReadOnlyCollection<Usuario>> ObtenerTodosAsync(CancellationToken cancellationToken = default);

    Task<bool> ExisteOtroConEmailAsync(string email, Guid? excluirId, CancellationToken cancellationToken = default);

    Task<int> ContarAdministradoresActivosAsync(CancellationToken cancellationToken = default);

    Task<bool> TieneVentasAsync(Guid usuarioId, CancellationToken cancellationToken = default);

    void Eliminar(Usuario usuario);
}
