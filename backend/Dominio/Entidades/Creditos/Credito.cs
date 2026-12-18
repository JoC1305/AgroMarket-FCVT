using Dominio.Entidades.Ventas;

namespace Dominio.Entidades.Creditos;

public class Credito
{
    public Guid Id { get; private set; }

    public Guid VentaId { get; private set; }

    public Guid ClienteId { get; private set; }

    public Guid UsuarioId { get; private set; }

    public DateTime FechaApertura { get; private set; }

    public DateTime FechaVencimiento { get; private set; }

    public decimal MontoOriginal { get; private set; }

    public decimal SaldoPendiente { get; private set; }

    public EstadoCredito Estado { get; private set; }

    public ICollection<PagoCredito> Pagos { get; private set; } = new List<PagoCredito>();

    private Credito()
    {
    }

    private Credito(
        Guid ventaId,
        Guid clienteId,
        Guid usuarioId,
        decimal montoOriginal,
        DateTime fechaApertura,
        DateTime fechaVencimiento
    )
    {
        if (ventaId == Guid.Empty)
        {
            throw new ArgumentException("La venta es obligatoria.", nameof(ventaId));
        }

        if (clienteId == Guid.Empty)
        {
            throw new ArgumentException("El cliente es obligatorio.", nameof(clienteId));
        }

        if (usuarioId == Guid.Empty)
        {
            throw new ArgumentException("El usuario es obligatorio.", nameof(usuarioId));
        }

        if (montoOriginal <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(montoOriginal), "El monto del credito debe ser mayor que cero.");
        }

        var apertura = fechaApertura == default ? DateTime.UtcNow : fechaApertura;
        if (fechaVencimiento.Date < apertura.Date)
        {
            throw new ArgumentException("La fecha de vencimiento no puede ser anterior a la fecha de apertura.", nameof(fechaVencimiento));
        }

        Id = Guid.NewGuid();
        VentaId = ventaId;
        ClienteId = clienteId;
        UsuarioId = usuarioId;
        FechaApertura = apertura;
        FechaVencimiento = fechaVencimiento;
        MontoOriginal = montoOriginal;
        SaldoPendiente = montoOriginal;
        Estado = EstadoCredito.Pendiente;
        Pagos = new List<PagoCredito>();
    }

    public static Credito Crear(
        Guid ventaId,
        Guid clienteId,
        Guid usuarioId,
        decimal montoOriginal,
        DateTime fechaVencimiento,
        DateTime? fechaApertura = null
    )
    {
        return new Credito(ventaId, clienteId, usuarioId, montoOriginal, fechaApertura ?? DateTime.UtcNow, fechaVencimiento);
    }

    public PagoCredito RegistrarPago(decimal monto, MetodoPago metodoPago, string? observacion = null, DateTime? fecha = null)
    {
        if (Estado == EstadoCredito.Cancelado)
        {
            throw new InvalidOperationException("El credito ya se encuentra cancelado.");
        }

        if (monto > SaldoPendiente)
        {
            throw new InvalidOperationException("El pago no puede superar el saldo pendiente.");
        }

        var pago = PagoCredito.Crear(Id, monto, metodoPago, observacion, fecha);
        Pagos.Add(pago);
        SaldoPendiente -= pago.Monto;
        ActualizarEstado();

        return pago;
    }

    /// <summary>
    /// Ajusta el monto cuando la venta asociada se edita. Solo se permite si el
    /// credito todavia no tiene pagos registrados.
    /// </summary>
    public void AjustarMonto(decimal nuevoMonto)
    {
        if (Pagos.Count > 0)
        {
            throw new InvalidOperationException("No se puede modificar un credito que ya tiene pagos registrados.");
        }

        if (nuevoMonto <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(nuevoMonto), "El monto del credito debe ser mayor que cero.");
        }

        MontoOriginal = nuevoMonto;
        SaldoPendiente = nuevoMonto;
        Estado = EstadoCredito.Pendiente;
    }

    public bool TienePagos => Pagos.Count > 0;

    public void MarcarVencido(DateTime fechaReferencia)
    {
        if (Estado != EstadoCredito.Cancelado && FechaVencimiento.Date < fechaReferencia.Date)
        {
            Estado = EstadoCredito.Vencido;
        }
    }

    private void ActualizarEstado()
    {
        if (SaldoPendiente == 0)
        {
            Estado = EstadoCredito.Cancelado;
            return;
        }

        Estado = SaldoPendiente < MontoOriginal ? EstadoCredito.Parcial : EstadoCredito.Pendiente;
    }
}
