using Dominio.Entidades.Clientes;

namespace Aplicacion.Clientes.ObtenerClientes;

public sealed record ClienteDto(
    Guid Id,
    string Cedula,
    string Nombre,
    string Telefono,
    string Correo,
    DateTime FechaRegistro,
    bool Bloqueado
)
{
    public static ClienteDto Desde(Cliente cliente) =>
        new(cliente.Id, cliente.Cedula, cliente.Nombre, cliente.Telefono, cliente.Correo, cliente.FechaRegistro, cliente.Bloqueado);
}
