using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Creditos.ObtenerCreditos;

namespace Aplicacion.Creditos.ObtenerCredito;

public sealed class ObtenerCreditoQueryHandler(IRepositorioCredito repositorio) : IQueryHandler<ObtenerCreditoQuery, CreditoDto>
{
    public async Task<Result<CreditoDto>> Handle(ObtenerCreditoQuery query, CancellationToken cancellationToken = default)
    {
        var credito = await repositorio.ObtenerPorIdAsync(query.Id, cancellationToken);
        return credito is null
            ? Result<CreditoDto>.Fallo(new Error("Credito.NoEncontrado", "El credito indicado no existe."))
            : Result<CreditoDto>.Exito(CreditoDto.Desde(credito));
    }
}
