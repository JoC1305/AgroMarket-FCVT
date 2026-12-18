using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Contabilidad;
using Dominio.Entidades.Gastos;

namespace Aplicacion.Gastos.RegistrarGasto;

/// <summary>Registra un gasto operativo y su asiento: Gastos operativos (debe) contra Caja y bancos (haber).</summary>
public sealed class RegistrarGastoCommandHandler(IRepositorioGasto gastos, IRepositorioAsientoContable asientos, IUnidadDeTrabajo uow) : ICommandHandler<RegistrarGastoCommand, Guid>
{
    public async Task<Result<Guid>> Handle(RegistrarGastoCommand command, CancellationToken cancellationToken = default)
    {
        try
        {
            var gasto = Gasto.Crear(command.Descripcion, command.Monto, command.Categoria, command.UsuarioId, command.Fecha);
            var asiento = AsientoContable.Crear($"Gasto: {gasto.Descripcion}", gasto.Fecha);
            asiento.AgregarDetalle(CuentasPredeterminadas.GastosOperativos, gasto.Monto, 0);
            asiento.AgregarDetalle(CuentasPredeterminadas.CajaBancos, 0, gasto.Monto);

            await gastos.AgregarAsync(gasto, cancellationToken);
            await asientos.AgregarAsync(asiento, cancellationToken);
            await uow.GuardarCambiosAsync(cancellationToken);
            return Result<Guid>.Exito(gasto.Id);
        }
        catch (ArgumentException ex)
        {
            return Result<Guid>.Fallo(new Error("Gasto.DatosInvalidos", ex.Message));
        }
    }
}
