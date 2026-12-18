using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Contabilidad;
using Dominio.Entidades.Creditos;

namespace Aplicacion.Creditos.RegistrarCredito;

public sealed class RegistrarCreditoCommandHandler : ICommandHandler<RegistrarCreditoCommand, Guid>
{
    private readonly IRepositorioAsientoContable repositorioAsientoContable;
    private readonly IRepositorioCredito repositorioCredito;
    private readonly IUnidadDeTrabajo unidadDeTrabajo;

    public RegistrarCreditoCommandHandler(
        IRepositorioCredito repositorioCredito,
        IRepositorioAsientoContable repositorioAsientoContable,
        IUnidadDeTrabajo unidadDeTrabajo
    )
    {
        this.repositorioCredito = repositorioCredito;
        this.repositorioAsientoContable = repositorioAsientoContable;
        this.unidadDeTrabajo = unidadDeTrabajo;
    }

    public async Task<Result<Guid>> Handle(RegistrarCreditoCommand command, CancellationToken cancellationToken = default)
    {
        if (await repositorioCredito.ExisteParaVentaAsync(command.VentaId, cancellationToken))
        {
            return Result<Guid>.Fallo(new Error("Credito.VentaDuplicada", "Ya existe un credito registrado para esta venta."));
        }

        try
        {
            var credito = Credito.Crear(
                command.VentaId,
                command.ClienteId,
                command.UsuarioId,
                command.Monto,
                command.FechaVencimiento
            );

            var asiento = AsientoContable.Crear($"Registro de credito por venta {command.VentaId}");
            asiento.AgregarDetalle(command.CuentaClientesPorCobrarId ?? CuentasPredeterminadas.ClientesPorCobrar, command.Monto, 0);
            asiento.AgregarDetalle(command.CuentaVentasId ?? CuentasPredeterminadas.Ventas, 0, command.Monto);

            await repositorioCredito.AgregarAsync(credito, cancellationToken);
            await repositorioAsientoContable.AgregarAsync(asiento, cancellationToken);
            await unidadDeTrabajo.GuardarCambiosAsync(cancellationToken);

            return Result<Guid>.Exito(credito.Id);
        }
        catch (ArgumentException ex)
        {
            return Result<Guid>.Fallo(new Error("Credito.DatosInvalidos", ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return Result<Guid>.Fallo(new Error("Credito.OperacionInvalida", ex.Message));
        }
    }
}
