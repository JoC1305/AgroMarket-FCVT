using Aplicacion.Abstracciones.Persistencia;
using Dominio.Entidades.Clientes;
using Microsoft.EntityFrameworkCore;

namespace Infraestructura.Persistencia.Repositorios;

public sealed class RepositorioCliente(ContextoDb contextoDb) : IRepositorioCliente
{
    public async Task AgregarAsync(Cliente cliente, CancellationToken cancellationToken = default)
    {
        await contextoDb.Clientes.AddAsync(cliente, cancellationToken);
    }

    public Task<Cliente?> ObtenerPorIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        return contextoDb.Clientes.FirstOrDefaultAsync(cliente => cliente.Id == id, cancellationToken);
    }

    public Task<Cliente?> ObtenerPorCedulaAsync(string cedula, CancellationToken cancellationToken = default)
    {
        var valor = cedula.Trim();
        return contextoDb.Clientes.AsNoTracking().FirstOrDefaultAsync(cliente => cliente.Cedula == valor, cancellationToken);
    }

    public async Task<IReadOnlyCollection<Cliente>> ObtenerTodosAsync(string? busqueda, CancellationToken cancellationToken = default)
    {
        var consulta = contextoDb.Clientes.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(busqueda))
        {
            var texto = busqueda.Trim().ToLower();
            consulta = consulta.Where(cliente => cliente.Cedula.Contains(texto) || cliente.Nombre.ToLower().Contains(texto));
        }

        return await consulta.OrderBy(cliente => cliente.Nombre).ToArrayAsync(cancellationToken);
    }

    public Task<bool> ExisteOtroConCedulaAsync(string cedula, Guid? excluirId, CancellationToken cancellationToken = default)
    {
        var valor = cedula.Trim();
        return contextoDb.Clientes.AnyAsync(cliente => cliente.Cedula == valor && (!excluirId.HasValue || cliente.Id != excluirId), cancellationToken);
    }

    public async Task<bool> TieneMovimientosAsync(Guid clienteId, CancellationToken cancellationToken = default)
    {
        return await contextoDb.Ventas.AnyAsync(venta => venta.ClienteId == clienteId, cancellationToken)
            || await contextoDb.Creditos.AnyAsync(credito => credito.ClienteId == clienteId, cancellationToken);
    }

    public void Eliminar(Cliente cliente)
    {
        contextoDb.Clientes.Remove(cliente);
    }
}
