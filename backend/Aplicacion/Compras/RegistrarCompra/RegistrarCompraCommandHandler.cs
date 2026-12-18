using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Compras;

namespace Aplicacion.Compras.RegistrarCompra;

/// <summary>
/// Registra una compra a un proveedor en estado Pendiente (CU-06).
/// El stock no cambia hasta que la compra se marca como Entregado (CU-07).
/// </summary>
public sealed class RegistrarCompraCommandHandler : ICommandHandler<RegistrarCompraCommand, Guid>
{
    private readonly IRepositorioCompra repositorioCompra;
    private readonly IRepositorioProducto repositorioProducto;
    private readonly IRepositorioProveedor repositorioProveedor;
    private readonly IUnidadDeTrabajo unidadDeTrabajo;

    public RegistrarCompraCommandHandler(
        IRepositorioCompra repositorioCompra,
        IRepositorioProducto repositorioProducto,
        IRepositorioProveedor repositorioProveedor,
        IUnidadDeTrabajo unidadDeTrabajo
    )
    {
        this.repositorioCompra = repositorioCompra;
        this.repositorioProducto = repositorioProducto;
        this.repositorioProveedor = repositorioProveedor;
        this.unidadDeTrabajo = unidadDeTrabajo;
    }

    public async Task<Result<Guid>> Handle(RegistrarCompraCommand command, CancellationToken cancellationToken = default)
    {
        if (command.Detalles is null || command.Detalles.Count == 0)
        {
            return Result<Guid>.Fallo(new Error("Compra.SinDetalles", "La compra debe tener al menos un detalle."));
        }

        var proveedor = await repositorioProveedor.ObtenerPorIdAsync(command.ProveedorId, cancellationToken);
        if (proveedor is null)
        {
            return Result<Guid>.Fallo(new Error("Proveedor.NoEncontrado", "El proveedor indicado no existe."));
        }

        if (!proveedor.Activo)
        {
            return Result<Guid>.Fallo(new Error("Proveedor.Inactivo", "El proveedor indicado esta desactivado."));
        }

        try
        {
            var compra = Compra.Crear(command.ProveedorId, command.FechaEntrega, command.PedidoId);

            foreach (var detalle in command.Detalles)
            {
                if (detalle.ProductoId is { } productoId && productoId != Guid.Empty
                    && await repositorioProducto.ObtenerPorIdAsync(productoId, cancellationToken) is null)
                {
                    return Result<Guid>.Fallo(new Error("Producto.NoEncontrado", "Uno de los productos indicados no existe."));
                }

                compra.AgregarDetalle(detalle.ProductoId, detalle.Cantidad, detalle.PrecioCompra, detalle.NombreProducto, detalle.CodigoBarras);
            }

            await repositorioCompra.AgregarAsync(compra, cancellationToken);
            await unidadDeTrabajo.GuardarCambiosAsync(cancellationToken);

            return Result<Guid>.Exito(compra.Id);
        }
        catch (ArgumentException ex)
        {
            return Result<Guid>.Fallo(new Error("Compra.DatosInvalidos", ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return Result<Guid>.Fallo(new Error("Compra.OperacionInvalida", ex.Message));
        }
    }
}
