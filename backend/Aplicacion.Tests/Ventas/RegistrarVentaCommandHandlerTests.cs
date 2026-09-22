using Aplicacion.Abstracciones.Eventos;
using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Ventas.RegistrarVenta;
using Dominio.Comun;
using Dominio.Entidades.Contabilidad;
using Dominio.Entidades.Inventario;
using Dominio.Entidades.Ventas;
using Xunit;

namespace Aplicacion.Tests.Ventas;

public sealed class RegistrarVentaCommandHandlerTests
{
    [Fact]
    public async Task Handle_RegistraVenta_CreaMovimientoAsientoYDespachaEvento()
    {
        var producto = Producto.Crear("001", "Arroz", 1, 2, Guid.NewGuid(), stock: 10);
        var repositorioProducto = new RepositorioProductoFake(producto);
        var repositorioVenta = new RepositorioVentaFake();
        var repositorioMovimiento = new RepositorioMovimientoInventarioFake();
        var repositorioAsiento = new RepositorioAsientoContableFake();
        var unidadDeTrabajo = new UnidadDeTrabajoFake();
        var dispatcher = new DomainEventDispatcherFake();
        var handler = new RegistrarVentaCommandHandler(
            repositorioVenta,
            repositorioProducto,
            repositorioMovimiento,
            repositorioAsiento,
            unidadDeTrabajo,
            dispatcher
        );

        var command = new RegistrarVentaCommand(
            Guid.NewGuid(),
            MetodoPago.Efectivo,
            false,
            new[] { new DetalleRegistrarVentaCommand(producto.Id, 3, 2) },
            Guid.NewGuid(),
            Guid.NewGuid(),
            null
        );

        var result = await handler.Handle(command, TestContext.Current.CancellationToken);

        Assert.True(result.EsExitoso);
        Assert.Equal(7, producto.Stock);
        Assert.Single(repositorioVenta.Ventas);
        Assert.Single(repositorioMovimiento.Movimientos);
        Assert.Single(repositorioAsiento.Asientos);
        Assert.Equal(6, repositorioVenta.Ventas[0].Total);
        Assert.Equal(1, unidadDeTrabajo.Guardados);
        Assert.Single(dispatcher.Eventos);
        Assert.Empty(repositorioVenta.Ventas[0].EventosDominio);
    }

    [Fact]
    public async Task Handle_SinStock_RetornaFalloYSinPersistir()
    {
        var producto = Producto.Crear("001", "Arroz", 1, 2, Guid.NewGuid(), stock: 1);
        var repositorioProducto = new RepositorioProductoFake(producto);
        var repositorioVenta = new RepositorioVentaFake();
        var repositorioMovimiento = new RepositorioMovimientoInventarioFake();
        var repositorioAsiento = new RepositorioAsientoContableFake();
        var unidadDeTrabajo = new UnidadDeTrabajoFake();
        var dispatcher = new DomainEventDispatcherFake();
        var handler = new RegistrarVentaCommandHandler(
            repositorioVenta,
            repositorioProducto,
            repositorioMovimiento,
            repositorioAsiento,
            unidadDeTrabajo,
            dispatcher
        );

        var command = new RegistrarVentaCommand(
            Guid.NewGuid(),
            MetodoPago.Efectivo,
            false,
            new[] { new DetalleRegistrarVentaCommand(producto.Id, 2, 2) },
            Guid.NewGuid(),
            Guid.NewGuid(),
            null
        );

        var result = await handler.Handle(command, TestContext.Current.CancellationToken);

        Assert.True(result.EsError);
        Assert.Equal("Venta.OperacionInvalida", result.Error.Codigo);
        Assert.Empty(repositorioVenta.Ventas);
        Assert.Empty(repositorioMovimiento.Movimientos);
        Assert.Empty(repositorioAsiento.Asientos);
        Assert.Equal(0, unidadDeTrabajo.Guardados);
        Assert.Empty(dispatcher.Eventos);
    }

    private sealed class RepositorioVentaFake : IRepositorioVenta
    {
        public List<Venta> Ventas { get; } = new();

        public Task AgregarAsync(Venta venta, CancellationToken cancellationToken = default)
        {
            Ventas.Add(venta);
            return Task.CompletedTask;
        }

        public Task<Venta?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return Task.FromResult(Ventas.FirstOrDefault(venta => venta.Id == id));
        }

        public Task<IReadOnlyCollection<Venta>> ObtenerTodasAsync(Guid? usuarioId, bool incluirCanceladas, CancellationToken cancellationToken = default)
        {
            return Task.FromResult<IReadOnlyCollection<Venta>>(Ventas);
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

    private sealed class DomainEventDispatcherFake : IDomainEventDispatcher
    {
        public List<IDomainEvent> Eventos { get; } = new();

        public Task DispatchAsync(IReadOnlyCollection<IDomainEvent> eventos, CancellationToken cancellationToken = default)
        {
            Eventos.AddRange(eventos);
            return Task.CompletedTask;
        }
    }
}
