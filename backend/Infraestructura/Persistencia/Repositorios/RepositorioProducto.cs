using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Inventario;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioProducto : IRepositorioProducto
{
    private readonly ContextoDb contextoDb;

    public RepositorioProducto(ContextoDb contextoDb)
    {
        this.contextoDb = contextoDb;
    }

    public async Task AgregarAsync(Producto producto, CancellationToken cancellationToken = default)
    {
        await contextoDb.Productos.AddAsync(producto, cancellationToken);
    }

    public Task<Producto?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return contextoDb.Productos.FirstOrDefaultAsync(producto => producto.Id == id, cancellationToken);
    }

    public Task<Producto?> ObtenerPorCodigoBarrasAsync(string codigoBarras, CancellationToken cancellationToken = default)
    {
        var codigoNormalizado = codigoBarras.Trim();
        return contextoDb.Productos
            .AsNoTracking()
            .FirstOrDefaultAsync(producto => producto.Codigo_Barras == codigoNormalizado, cancellationToken);
    }

    public async Task<IReadOnlyCollection<Producto>> ObtenerTodosAsync(CancellationToken cancellationToken = default)
    {
        return await contextoDb.Productos.AsNoTracking().OrderBy(producto => producto.Nombre).ToArrayAsync(cancellationToken);
    }

    public async Task<IReadOnlyCollection<Producto>> BuscarAsync(
        string? codigoBarras,
        string? nombre,
        bool incluirInactivos,
        CancellationToken cancellationToken = default
    )
    {
        var consulta = contextoDb.Productos.AsNoTracking().AsQueryable();

        if (!incluirInactivos)
        {
            consulta = consulta.Where(producto => producto.Activo);
        }

        if (!string.IsNullOrWhiteSpace(codigoBarras))
        {
            var codigoNormalizado = codigoBarras.Trim();
            consulta = consulta.Where(producto => producto.Codigo_Barras == codigoNormalizado);
        }

        if (!string.IsNullOrWhiteSpace(nombre))
        {
            var nombreNormalizado = nombre.Trim();
            consulta = consulta.Where(producto => EF.Functions.ILike(producto.Nombre, $"%{nombreNormalizado}%"));
        }

        return await consulta.OrderBy(producto => producto.Nombre).ToArrayAsync(cancellationToken);
    }

    public Task<bool> ExisteCodigoBarrasAsync(string codigoBarras, CancellationToken cancellationToken = default)
    {
        var codigoNormalizado = codigoBarras.Trim();
        return contextoDb.Productos.AnyAsync(producto => producto.Codigo_Barras == codigoNormalizado, cancellationToken);
    }

    public Task<bool> ExisteOtroConCodigoBarrasAsync(
        string codigoBarras,
        Guid productoId,
        CancellationToken cancellationToken = default
    )
    {
        var codigoNormalizado = codigoBarras.Trim();
        return contextoDb.Productos.AnyAsync(
            producto => producto.Codigo_Barras == codigoNormalizado && producto.Id != productoId,
            cancellationToken
        );
    }
}
