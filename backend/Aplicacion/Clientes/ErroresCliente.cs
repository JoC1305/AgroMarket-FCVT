using Aplicacion.Comun.Resultados;

namespace Aplicacion.Clientes;

internal static class ErroresCliente
{
    public static readonly Error NoEncontrado = new("Cliente.NoEncontrado", "El cliente indicado no existe.");
    public static readonly Error CedulaDuplicada = new("Cliente.CedulaDuplicada", "Ya existe un cliente registrado con esa cedula.");
    public static readonly Error TieneMovimientos = new("Cliente.TieneMovimientos", "El cliente tiene ventas o creditos registrados; puede bloquearlo en lugar de eliminarlo.");

    public static Error DatosInvalidos(string mensaje) => new("Cliente.DatosInvalidos", mensaje);
}
