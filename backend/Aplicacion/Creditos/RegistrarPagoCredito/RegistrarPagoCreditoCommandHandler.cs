using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Contabilidad;

namespace Aplicacion.Creditos.RegistrarPagoCredito;

public sealed class RegistrarPagoCreditoCommandHandler : ICommandHandler<RegistrarPagoCreditoCommand>
{
    private readonly IRepositorioAsientoContable repositorioAsientoContable;
    private readonly IRepositorioCredito repositorioCredito;
    private readonly IUnidadDeTrabajo unidadDeTrabajo;

    public RegistrarPagoCreditoCommandHandler(
        IRepositorioCredito repositorioCredito,
        IRepositorioAsientoContable repositorioAsientoContable,
        IUnidadDeTrabajo unidadDeTrabajo
    )
    {
        this.repositorioCredito = repositorioCredito;
        this.repositorioAsientoContable = repositorioAsientoContable;
        this.unidadDeTrabajo = unidadDeTrabajo;
    }

    public async Task<Result> Handle(RegistrarPagoCreditoCommand command, CancellationToken cancellationToken = default)
    {
        var credito = await repositorioCredito.ObtenerPorIdAsync(command.CreditoId, cancellationToken);
        if (credito is null)
        {
            return Result.Fallo(new Error("Credito.NoEncontrado", "El credito indicado no existe."));
        }

        try
        {
            credito.RegistrarPago(command.Monto, command.MetodoPago, command.Observacion);

            var asiento = AsientoContable.Crear($"Pago de credito {command.CreditoId}");
            asiento.AgregarDetalle(command.CuentaCajaBancoId, command.Monto, 0);
            asiento.AgregarDetalle(command.CuentaClientesPorCobrarId, 0, command.Monto);

            await repositorioAsientoContable.AgregarAsync(asiento, cancellationToken);
            await unidadDeTrabajo.GuardarCambiosAsync(cancellationToken);

            return Result.Exito();
        }
        catch (ArgumentException ex)
        {
            return Result.Fallo(new Error("Credito.DatosInvalidos", ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return Result.Fallo(new Error("Credito.OperacionInvalida", ex.Message));
        }
    }
}
