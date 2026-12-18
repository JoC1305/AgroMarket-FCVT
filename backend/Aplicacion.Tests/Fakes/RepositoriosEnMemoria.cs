using Aplicacion.Abstracciones.Eventos;
using Aplicacion.Abstracciones.Persistencia;
using Dominio.Comun;
using Dominio.Entidades.Clientes;
using Dominio.Entidades.Compras;
using Dominio.Entidades.Contabilidad;
using Dominio.Entidades.Creditos;
using Dominio.Entidades.Inventario;
using Dominio.Entidades.Proveedores;
using Dominio.Entidades.Usuarios;
using Dominio.Entidades.Ventas;

namespace Aplicacion.Tests.Fakes;

/// <summary>Repositorios en memoria compartidos por las pruebas de la capa de aplicacion.</summary>
internal sealed class RepositorioVentaFake : IRepositorioVenta
{
    public List<Venta> Ventas { get; } = new();

    public Task AgregarAsync(Venta venta, CancellationToken cancellationToken = default)
    {
        Ventas.Add(venta);
        return Task.CompletedTask;
    }

    public Task<Venta?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Ventas.FirstOrDefault(venta => venta.Id == id));

    public Task<IReadOnlyCollection<Venta>> ObtenerTodasAsync(Guid? usuarioId, bool incluirCanceladas, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Venta>>(Ventas);
}

internal sealed class RepositorioProductoFake(params Producto[] iniciales) : IRepositorioProducto
{
    private readonly List<Producto> productos = iniciales.ToList();

    public Task AgregarAsync(Producto producto, CancellationToken cancellationToken = default)
    {
        productos.Add(producto);
        return Task.CompletedTask;
    }

    public Task<Producto?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        Task.FromResult(productos.FirstOrDefault(producto => producto.Id == id));

    public Task<IReadOnlyCollection<Producto>> ObtenerTodosAsync(CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Producto>>(productos);

    public Task<Producto?> ObtenerPorCodigoBarrasAsync(string codigoBarras, CancellationToken cancellationToken = default) =>
        Task.FromResult(productos.FirstOrDefault(producto => producto.Codigo_Barras == codigoBarras));

    public Task<IReadOnlyCollection<Producto>> BuscarAsync(string? codigoBarras, string? nombre, bool incluirInactivos, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Producto>>(productos);

    public Task<bool> ExisteCodigoBarrasAsync(string codigoBarras, CancellationToken cancellationToken = default) =>
        Task.FromResult(productos.Any(producto => producto.Codigo_Barras == codigoBarras));

    public Task<bool> ExisteOtroConCodigoBarrasAsync(string codigoBarras, Guid productoId, CancellationToken cancellationToken = default) =>
        Task.FromResult(productos.Any(producto => producto.Codigo_Barras == codigoBarras && producto.Id != productoId));
}

internal sealed class RepositorioMovimientoInventarioFake : IRepositorioMovimientoInventario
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

    public Task<IReadOnlyCollection<MovimientoInventario>> ObtenerTodosAsync(Guid? productoId, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<MovimientoInventario>>(Movimientos.Where(m => !productoId.HasValue || m.ProductoId == productoId).ToArray());
}

internal sealed class RepositorioAsientoContableFake : IRepositorioAsientoContable
{
    public List<AsientoContable> Asientos { get; } = new();

    public Task AgregarAsync(AsientoContable asientoContable, CancellationToken cancellationToken = default)
    {
        Asientos.Add(asientoContable);
        return Task.CompletedTask;
    }
}

internal sealed class RepositorioCompraFake : IRepositorioCompra
{
    public List<Compra> Compras { get; } = new();

    public Task AgregarAsync(Compra compra, CancellationToken cancellationToken = default)
    {
        Compras.Add(compra);
        return Task.CompletedTask;
    }

    public Task<Compra?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Compras.FirstOrDefault(compra => compra.Id == id));

    public Task<IReadOnlyCollection<Compra>> ObtenerTodasAsync(Guid? proveedorId, bool incluirCanceladas, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Compra>>(Compras);
}

internal sealed class RepositorioProveedorFake(params Proveedor[] iniciales) : IRepositorioProveedor
{
    private readonly List<Proveedor> proveedores = iniciales.ToList();

    public Task AgregarAsync(Proveedor proveedor, CancellationToken cancellationToken = default)
    {
        proveedores.Add(proveedor);
        return Task.CompletedTask;
    }

    public Task<Proveedor?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        Task.FromResult(proveedores.FirstOrDefault(p => p.Id == id));

    public Task<IReadOnlyCollection<Proveedor>> ObtenerTodosAsync(bool incluirInactivos, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Proveedor>>(proveedores);

    public Task<bool> ExisteOtroConRucAsync(string ruc, Guid? excluirId, CancellationToken cancellationToken = default) =>
        Task.FromResult(proveedores.Any(p => p.Ruc == ruc && p.Id != excluirId));

    public Task<bool> TieneComprasAsync(Guid proveedorId, CancellationToken cancellationToken = default) => Task.FromResult(false);

    public void Eliminar(Proveedor proveedor) => proveedores.Remove(proveedor);
}

internal sealed class RepositorioClienteFake(params Cliente[] iniciales) : IRepositorioCliente
{
    private readonly List<Cliente> clientes = iniciales.ToList();

    public Task AgregarAsync(Cliente cliente, CancellationToken cancellationToken = default)
    {
        clientes.Add(cliente);
        return Task.CompletedTask;
    }

    public Task<Cliente?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        Task.FromResult(clientes.FirstOrDefault(c => c.Id == id));

    public Task<Cliente?> ObtenerPorCedulaAsync(string cedula, CancellationToken cancellationToken = default) =>
        Task.FromResult(clientes.FirstOrDefault(c => c.Cedula == cedula));

    public Task<IReadOnlyCollection<Cliente>> ObtenerTodosAsync(string? busqueda, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Cliente>>(clientes);

    public Task<bool> ExisteOtroConCedulaAsync(string cedula, Guid? excluirId, CancellationToken cancellationToken = default) =>
        Task.FromResult(clientes.Any(c => c.Cedula == cedula && c.Id != excluirId));

    public Task<bool> TieneMovimientosAsync(Guid clienteId, CancellationToken cancellationToken = default) => Task.FromResult(false);

    public void Eliminar(Cliente cliente) => clientes.Remove(cliente);
}

internal sealed class RepositorioCreditoFake : IRepositorioCredito
{
    public List<Credito> Creditos { get; } = new();

    public Task AgregarAsync(Credito credito, CancellationToken cancellationToken = default)
    {
        Creditos.Add(credito);
        return Task.CompletedTask;
    }

    public Task<Credito?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Creditos.FirstOrDefault(c => c.Id == id));

    public Task<Credito?> ObtenerPorVentaAsync(Guid ventaId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Creditos.FirstOrDefault(c => c.VentaId == ventaId));

    public Task<IReadOnlyCollection<Credito>> ObtenerTodosAsync(CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Credito>>(Creditos);

    public Task<IReadOnlyCollection<Credito>> ObtenerPorClienteAsync(Guid clienteId, CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Credito>>(Creditos.Where(c => c.ClienteId == clienteId).ToArray());

    public Task<bool> ExisteParaVentaAsync(Guid ventaId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Creditos.Any(c => c.VentaId == ventaId));

    public void Eliminar(Credito credito) => Creditos.Remove(credito);
}

internal sealed class RepositorioUsuarioFake(params Usuario[] iniciales) : IRepositorioUsuario
{
    public List<Usuario> Usuarios { get; } = iniciales.ToList();

    public Task AgregarAsync(Usuario usuario, CancellationToken cancellationToken = default)
    {
        Usuarios.Add(usuario);
        return Task.CompletedTask;
    }

    public Task<Usuario?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        Task.FromResult(Usuarios.FirstOrDefault(u => u.Id == id));

    public Task<Usuario?> ObtenerPorEmailAsync(string email, CancellationToken cancellationToken = default) =>
        Task.FromResult(Usuarios.FirstOrDefault(u => u.Email == email.Trim().ToLowerInvariant()));

    public Task<IReadOnlyCollection<Usuario>> ObtenerTodosAsync(CancellationToken cancellationToken = default) =>
        Task.FromResult<IReadOnlyCollection<Usuario>>(Usuarios);

    public Task<bool> ExisteOtroConEmailAsync(string email, Guid? excluirId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Usuarios.Any(u => u.Email == email.Trim().ToLowerInvariant() && u.Id != excluirId));

    public Task<int> ContarAdministradoresActivosAsync(CancellationToken cancellationToken = default) =>
        Task.FromResult(Usuarios.Count(u => u.Rol == RolUsuario.Administrador && u.Activo));

    public Task<bool> TieneVentasAsync(Guid usuarioId, CancellationToken cancellationToken = default) => Task.FromResult(false);

    public void Eliminar(Usuario usuario) => Usuarios.Remove(usuario);
}

internal sealed class UnidadDeTrabajoFake : IUnidadDeTrabajo
{
    public int Guardados { get; private set; }

    public Task<int> GuardarCambiosAsync(CancellationToken cancellationToken = default)
    {
        Guardados++;
        return Task.FromResult(1);
    }
}

internal sealed class DomainEventDispatcherFake : IDomainEventDispatcher
{
    public List<IDomainEvent> Eventos { get; } = new();

    public Task DispatchAsync(IReadOnlyCollection<IDomainEvent> eventos, CancellationToken cancellationToken = default)
    {
        Eventos.AddRange(eventos);
        return Task.CompletedTask;
    }
}
