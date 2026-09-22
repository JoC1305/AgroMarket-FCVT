using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Compras.RegistrarCompra;
using Dominio.Entidades.Compras;
using Dominio.Entidades.Contabilidad;
using Dominio.Entidades.Inventario;
using Xunit;

namespace Aplicacion.Tests.Compras;

public sealed class RegistrarCompraCommandHandlerTests
{
    [Fact]
    public async Task Handle_RegistraCompra_CreaMovimientoAsientoYAumentaStock()
    {
        var producto = Producto.Crear("001", "Arroz", 1, 2, Guid.NewGuid(), stock: 4);
        var repositorioProducto = new RepositorioProductoFake(producto);
        var repositorioCompra = new RepositorioCompraFake();
        var repositorioMovimiento = new RepositorioMovimientoInventarioFake();
        var repositorioAsiento = new RepositorioAsientoContableFake();
        var unidadDeTrabajo = new UnidadDeTrabajoFake();
        var handler = new RegistrarCompraCommandHandler(
            repositorioCompra,
            repositorioProducto,
            repositorioMovimiento,
            repositorioAsiento,
            unidadDeTrabajo
        );

        var command = new RegistrarCompraCommand(
            Guid.NewGuid(),
            Guid.NewGuid(),
            new[] { new DetalleRegistrarCompraCommand(producto.Id, 5, 1.25m) },
            Guid.NewGuid(),
            Guid.NewGuid()
        );

        var result = await handler.Handle(command, TestContext.Current.CancellationToken);

        Assert.True(result.EsExitoso);
        Assert.Equal(9, producto.Stock);
        Assert.Single(repositorioCompra.Compras);
        Assert.Single(repositorioMovimiento.Movimientos);
        Assert.Single(repositorioAsiento.Asientos);
        Assert.Equal(6.25m, repositorioCompra.Compras[0].Total);
        Assert.Equal(1, unidadDeTrabajo.Guardados);
    }

    private sealed class RepositorioCompraFake : IRepositorioCompra
    {
        public List<Compra> Compras { get; } = new();

        public Task AgregarAsync(Compra compra, CancellationToken cancellationToken = default)
        {
            Compras.Add(compra);
            return Task.CompletedTask;
        }

        public Task<Compra?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(Compras.FirstOrDefault(compra => compra.Id == id));
        }

        public Task<IReadOnlyCollection<Compra>> ObtenerTodasAsync(Guid? proveedorId, bool incluirAnuladas, CancellationToken cancellationToken = default)
        {
            return Task.FromResult<IReadOnlyCollection<Compra>>(Compras);
        }
    }

    private sealed class RepositorioProductoFake : IRepositorioProducto
    {
        private readonly List<Producto> productos;

        public RepositorioProductoFake(params Producto[] productos)
        {
            this.productos = productos.ToList();
        }

        public Task AgregarAsync(Producto producto, CancellationToken cancellationToken = default)
        {
            productos.Add(producto);
            return Task.CompletedTask;
        }

        public Task<Producto?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(productos.FirstOrDefault(producto => producto.Id == id));
        }

        public Task<IReadOnlyCollection<Producto>> ObtenerTodosAsync(CancellationToken cancellationToken = default)
        {
            return Task.FromResult<IReadOnlyCollection<Producto>>(productos);
        }

        public Task<Producto?> ObtenerPorCodigoBarrasAsync(string codigoBarras, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(productos.FirstOrDefault(producto => producto.Codigo_Barras == codigoBarras));
        }

        public Task<IReadOnlyCollection<Producto>> BuscarAsync(string? codigoBarras, string? nombre, bool incluirInactivos, CancellationToken cancellationToken = default)
        {
            return Task.FromResult<IReadOnlyCollection<Producto>>(productos);
        }

        public Task<bool> ExisteCodigoBarrasAsync(string codigoBarras, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(productos.Any(producto => producto.Codigo_Barras == codigoBarras));
        }

        public Task<bool> ExisteOtroConCodigoBarrasAsync(string codigoBarras, Guid productoId, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(productos.Any(producto => producto.Codigo_Barras == codigoBarras && producto.Id != productoId));
        }
    }

    private sealed class RepositorioMovimientoInventarioFake : IRepositorioMovimientoInventario
    {
        public List<MovimientoInventario> Movimientos { get; } = new();

        public Task AgregarAsync(MovimientoInventario movimientoInventario, CancellationToken cancellationToken = default)
        {
            Movimientos.Add(movimientoInventario);
            return Task.CompletedTask;
        }

        public Task AgregarRangoAsync(IEnumerable<MovimientoInventario> movimientosInventario, CancellationToken cancellationToken = default)
        {
            Movimientos.AddRange(movimientosInventario);
            return Task.CompletedTask;
        }
    }

    private sealed class RepositorioAsientoContableFake : IRepositorioAsientoContable
    {
        public List<AsientoContable> Asientos { get; } = new();

        public Task AgregarAsync(AsientoContable asientoContable, CancellationToken cancellationToken = default)
        {
            Asientos.Add(asientoContable);
            return Task.CompletedTask;
        }
    }

    private sealed class UnidadDeTrabajoFake : IUnidadDeTrabajo
    {
        public int Guardados { get; private set; }

        public Task<int> GuardarCambiosAsync(CancellationToken cancellationToken = default)
        {
            Guardados++;
            return Task.FromResult(1);
        }
    }
}
