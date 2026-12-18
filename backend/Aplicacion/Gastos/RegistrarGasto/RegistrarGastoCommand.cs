using Dominio.Entidades.Gastos;

namespace Aplicacion.Gastos.RegistrarGasto;

public sealed record RegistrarGastoCommand(string Descripcion, decimal Monto, CategoriaGasto Categoria, DateTime? Fecha, Guid UsuarioId);
