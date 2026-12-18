namespace Aplicacion.Clientes.ActualizarCliente;

public sealed record ActualizarClienteCommand(Guid Id, string Cedula, string Nombre, string? Telefono, string? Correo);
