using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Usuarios;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioUsuario(ContextoDb contextoDb) : IRepositorioUsuario
{
    public async Task AgregarAsync(Usuario usuario, CancellationToken cancellationToken = default) =>
        await contextoDb.Usuarios.AddAsync(usuario, cancellationToken);

    public Task<Usuario?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        contextoDb.Usuarios.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);

    public Task<Usuario?> ObtenerPorEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        var valor = email.Trim().ToLowerInvariant();
        return contextoDb.Usuarios.FirstOrDefaultAsync(u => u.Email == valor, cancellationToken);
    }

    public async Task<IReadOnlyCollection<Usuario>> ObtenerTodosAsync(CancellationToken cancellationToken = default) =>
        await contextoDb.Usuarios.AsNoTracking().OrderBy(u => u.Nombre).ToArrayAsync(cancellationToken);

    public Task<bool> ExisteOtroConEmailAsync(string email, Guid? excluirId, CancellationToken cancellationToken = default)
    {
        var valor = email.Trim().ToLowerInvariant();
        return contextoDb.Usuarios.AnyAsync(u => u.Email == valor && (!excluirId.HasValue || u.Id != excluirId), cancellationToken);
    }

    public Task<int> ContarAdministradoresActivosAsync(CancellationToken cancellationToken = default) =>
        contextoDb.Usuarios.CountAsync(u => u.Rol == RolUsuario.Administrador && u.Activo, cancellationToken);

    public Task<bool> TieneVentasAsync(Guid usuarioId, CancellationToken cancellationToken = default) =>
        contextoDb.Ventas.AnyAsync(v => v.UsuarioId == usuarioId, cancellationToken);

    public void Eliminar(Usuario usuario) => contextoDb.Usuarios.Remove(usuario);
}
