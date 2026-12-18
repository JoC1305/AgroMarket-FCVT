namespace Aplicacion.Compras.ObtenerCompras;

public sealed record ObtenerComprasQuery(Guid? ProveedorId = null, bool IncluirCanceladas = true);
