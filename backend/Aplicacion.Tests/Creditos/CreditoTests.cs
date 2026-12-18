using Aplicacion.Creditos.ObtenerCreditos;
using Aplicacion.Creditos.RegistrarPagoCredito;
using Aplicacion.Tests.Fakes;
using Dominio.Entidades.Creditos;
using Dominio.Entidades.Ventas;
using Xunit;

namespace Aplicacion.Tests.Creditos;

public sealed class CreditoTests
{
    private static Credito NuevoCredito(decimal monto = 20, DateTime? vencimiento = null, DateTime? apertura = null) =>
        Credito.Crear(Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), monto, vencimiento ?? DateTime.UtcNow.AddDays(30), apertura);

    [Fact]
    public async Task RegistrarPago_AbonoParcial_ActualizaSaldoYEstado()
    {
        var repo = new RepositorioCreditoFake();
        var credito = NuevoCredito();
        await repo.AgregarAsync(credito, TestContext.Current.CancellationToken);
        var asientos = new RepositorioAsientoContableFake();
        var handler = new RegistrarPagoCreditoCommandHandler(repo, asientos, new UnidadDeTrabajoFake());

        var result = await handler.Handle(new RegistrarPagoCreditoCommand(credito.Id, 8, MetodoPago.Efectivo, null, null, "Abono"), TestContext.Current.CancellationToken);

        Assert.True(result.EsExitoso);
        Assert.Equal(12, credito.SaldoPendiente);
        Assert.Equal(EstadoCredito.Parcial, credito.Estado);
        Assert.Single(asientos.Asientos);
    }

    [Fact]
    public async Task RegistrarPago_MontoMayorALaDeuda_RetornaFallo()
    {
        var repo = new RepositorioCreditoFake();
        var credito = NuevoCredito();
        await repo.AgregarAsync(credito, TestContext.Current.CancellationToken);
        var handler = new RegistrarPagoCreditoCommandHandler(repo, new RepositorioAsientoContableFake(), new UnidadDeTrabajoFake());

        var result = await handler.Handle(new RegistrarPagoCreditoCommand(credito.Id, 25, MetodoPago.Efectivo, null, null, null), TestContext.Current.CancellationToken);

        Assert.Equal("Credito.MontoExcedido", result.Error.Codigo);
        Assert.Equal(20, credito.SaldoPendiente);
    }

    [Fact]
    public void PagoTotal_CambiaEstadoACancelado()
    {
        var credito = NuevoCredito();

        credito.RegistrarPago(20, MetodoPago.TransferenciaBancaria);

        Assert.Equal(0, credito.SaldoPendiente);
        Assert.Equal(EstadoCredito.Cancelado, credito.Estado);
    }

    [Fact]
    public void MarcarVencidos_SoloAfectaCreditosAtrasadosNoPagados()
    {
        var atrasado = NuevoCredito(vencimiento: DateTime.UtcNow.AddDays(-1), apertura: DateTime.UtcNow.AddDays(-31));
        var vigente = NuevoCredito();
        var pagado = NuevoCredito(vencimiento: DateTime.UtcNow.AddDays(-1), apertura: DateTime.UtcNow.AddDays(-31));
        pagado.RegistrarPago(20, MetodoPago.Efectivo);

        var huboCambios = ObtenerCreditosQueryHandler.MarcarVencidos([atrasado, vigente, pagado], DateTime.UtcNow);

        Assert.True(huboCambios);
        Assert.Equal(EstadoCredito.Vencido, atrasado.Estado);
        Assert.Equal(EstadoCredito.Pendiente, vigente.Estado);
        Assert.Equal(EstadoCredito.Cancelado, pagado.Estado);
    }

    [Fact]
    public void AjustarMonto_ConPagos_NoSePermite()
    {
        var credito = NuevoCredito();
        credito.RegistrarPago(5, MetodoPago.Efectivo);

        Assert.Throws<InvalidOperationException>(() => credito.AjustarMonto(30));
    }
}
