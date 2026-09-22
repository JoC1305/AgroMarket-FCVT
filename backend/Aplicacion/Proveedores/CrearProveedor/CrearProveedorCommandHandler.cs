using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Proveedores;
namespace Aplicacion.Proveedores.CrearProveedor;
public sealed class CrearProveedorCommandHandler(IRepositorioProveedor repositorio, IUnidadDeTrabajo uow) : ICommandHandler<CrearProveedorCommand, Guid>
{ public async Task<Result<Guid>> Handle(CrearProveedorCommand c, CancellationToken ct = default) { try { var x = Proveedor.Crear(c.Nombre, c.Telefono, c.Correo); await repositorio.AgregarAsync(x, ct); await uow.GuardarCambiosAsync(ct); return Result<Guid>.Exito(x.Id); } catch (ArgumentException e) { return Result<Guid>.Fallo(new Error("Proveedor.DatosInvalidos", e.Message)); } } }
