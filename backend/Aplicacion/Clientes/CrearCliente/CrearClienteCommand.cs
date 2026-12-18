namespace Aplicacion.Clientes.CrearCliente;

public sealed record CrearClienteCommand(string Cedula, string Nombre, string? Telefono, string? Correo);
