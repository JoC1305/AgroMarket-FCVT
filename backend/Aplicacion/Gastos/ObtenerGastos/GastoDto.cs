using Dominio.Entidades.Gastos;

namespace Aplicacion.Gastos.ObtenerGastos;

public sealed record GastoDto(Guid Id, DateTime Fecha, string Descripcion, decimal Monto, string Categoria, Guid UsuarioId)
{
    public static GastoDto Desde(Gasto g) => new(g.Id, g.Fecha, g.Descripcion, g.Monto, g.Categoria.ToString(), g.UsuarioId);
}
