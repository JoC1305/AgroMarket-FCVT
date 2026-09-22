using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Inventario;
namespace Aplicacion.Compras.ActualizarCompra;
public sealed class ActualizarCompraCommandHandler(IRepositorioCompra compras, IRepositorioProducto productos, IRepositorioMovimientoInventario movimientos, IUnidadDeTrabajo uow) : ICommandHandler<ActualizarCompraCommand>
{
    public async Task<Result> Handle(ActualizarCompraCommand command, CancellationToken cancellationToken = default)
    {
        var compra = await compras.ObtenerPorIdAsync(command.Id, cancellationToken);
        if (compra is null) return Result.Fallo(new Error("Compra.NoEncontrada", "La compra indicada no existe."));
        if (command.Detalles is null || command.Detalles.Count == 0) return Result.Fallo(new Error("Compra.SinDetalles", "La compra debe tener al menos un detalle."));
        try
        {
            foreach (var detalle in compra.Detalles.ToArray())
            {
                var producto = await productos.ObtenerPorIdAsync(detalle.ProductoId, cancellationToken);
                if (producto is null) return Result.Fallo(new Error("Producto.NoEncontrado", "Un producto de la compra ya no existe."));
                producto.DisminuirStock(detalle.Cantidad);
                await movimientos.AgregarAsync(MovimientoInventario.CrearSalida(producto.Id, detalle.Cantidad, $"Reversion de compra {compra.Id}"), cancellationToken);
            }
            foreach (var detalle in command.Detalles)
            {
                var producto = await productos.ObtenerPorIdAsync(detalle.ProductoId, cancellationToken);
                if (producto is null) return Result.Fallo(new Error("Producto.NoEncontrado", "Uno de los productos indicados no existe."));
                producto.AumentarStock(detalle.Cantidad);
                await movimientos.AgregarAsync(MovimientoInventario.CrearEntrada(producto.Id, detalle.Cantidad, $"Actualizacion de compra {compra.Id}"), cancellationToken);
            }
            compra.Actualizar(command.ProveedorId, command.PedidoId, command.Detalles.Select(x => (x.ProductoId, x.Cantidad, x.PrecioCompra)).ToArray());
            await uow.GuardarCambiosAsync(cancellationToken);
            return Result.Exito();
        }
        catch (ArgumentException ex) { return Result.Fallo(new Error("Compra.DatosInvalidos", ex.Message)); }
        catch (InvalidOperationException ex) { return Result.Fallo(new Error("Compra.OperacionInvalida", ex.Message)); }
    }
}
