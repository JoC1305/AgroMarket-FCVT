using Dominio.Entidades.Ventas;

namespace Dominio.Entidades.Creditos;

public class PagoCredito
{
    public Guid Id { get; private set; }

    public Guid CreditoId { get; private set; }

    public decimal Monto { get; private set; }

    public DateTime Fecha { get; private set; }

    public MetodoPago MetodoPago { get; private set; }

    public string Observacion { get; private set; } = string.Empty;

    private PagoCredito()
    {
    }

    private PagoCredito(Guid creditoId, decimal monto, MetodoPago metodoPago, DateTime fecha, string? observacion)
    {
        if (creditoId == Guid.Empty)
        {
            throw new ArgumentException("El credito es obligatorio.", nameof(creditoId));
        }

        if (monto <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(monto), "El monto del pago debe ser mayor que cero.");
        }

        if (!Enum.IsDefined(typeof(MetodoPago), metodoPago) || metodoPago == MetodoPago.Credito)
        {
            throw new ArgumentException("El metodo de pago no es valido para cancelar un credito.", nameof(metodoPago));
        }

        Id = Guid.NewGuid();
        CreditoId = creditoId;
        Monto = monto;
        MetodoPago = metodoPago;
        Fecha = fecha == default ? DateTime.UtcNow : fecha;
        Observacion = observacion?.Trim() ?? string.Empty;
    }

    public static PagoCredito Crear(Guid creditoId, decimal monto, MetodoPago metodoPago, string? observacion = null, DateTime? fecha = null)
    {
        return new PagoCredito(creditoId, monto, metodoPago, fecha ?? DateTime.UtcNow, observacion);
    }
}
