using Dominio.Entidades.Gastos;

namespace Aplicacion.Gastos.ActualizarGasto;

public sealed record ActualizarGastoCommand(Guid Id, string Descripcion, decimal Monto, CategoriaGasto Categoria, DateTime? Fecha);
