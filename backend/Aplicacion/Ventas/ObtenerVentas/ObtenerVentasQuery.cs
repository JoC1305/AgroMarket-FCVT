namespace Aplicacion.Ventas.ObtenerVentas;
public sealed record ObtenerVentasQuery(Guid? UsuarioId = null, bool IncluirCanceladas = false);
