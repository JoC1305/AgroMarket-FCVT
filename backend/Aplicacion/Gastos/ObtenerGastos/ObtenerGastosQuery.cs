namespace Aplicacion.Gastos.ObtenerGastos;

public sealed record ObtenerGastosQuery(DateTime? Desde = null, DateTime? Hasta = null);
