using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Compras;
namespace Aplicacion.Pedidos.CrearPedido;
public sealed class CrearPedidoCommandHandler(IRepositorioProveedor proveedores, IRepositorioPedido pedidos, IUnidadDeTrabajo uow) : ICommandHandler<CrearPedidoCommand, Guid>
{ public async Task<Result<Guid>> Handle(CrearPedidoCommand c, CancellationToken ct = default) { var proveedor = await proveedores.ObtenerPorIdAsync(c.ProveedorId, ct); if (proveedor is null || !proveedor.Activo) return Result<Guid>.Fallo(new Error("Proveedor.NoEncontrado", "El proveedor indicado no existe o esta inactivo.")); try { var x = Pedido.Crear(c.ProveedorId, c.FechaEsperada); await pedidos.AgregarAsync(x, ct); await uow.GuardarCambiosAsync(ct); return Result<Guid>.Exito(x.Id); } catch (ArgumentException e) { return Result<Guid>.Fallo(new Error("Pedido.DatosInvalidos", e.Message)); } } }
