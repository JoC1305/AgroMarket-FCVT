using Dominio.Entidades.Inventario;
using Xunit;

namespace Aplicacion.Tests.Productos;

public sealed class AjustarStockTests
{
    [Fact]
    public void AjustarSalida_ReduceStockYRegistraMovimientoDeAjuste()
    {
        var producto = Producto.Crear("001", "Producto vencido", 2, 3, Guid.NewGuid(), stock: 10);

        producto.AjustarStock(TipoAjusteStock.Salida, 3);
        var movimiento = MovimientoInventario.CrearAjuste(
            producto.Id,
            TipoAjusteStock.Salida,
            3,
            "Producto vencido"
        );

        Assert.Equal(7, producto.Stock);
        Assert.Equal(TipoMovimiento.AjusteSalida, movimiento.Tipo);
        Assert.Equal("Ajuste de inventario: Producto vencido", movimiento.Observacion);
    }
}
