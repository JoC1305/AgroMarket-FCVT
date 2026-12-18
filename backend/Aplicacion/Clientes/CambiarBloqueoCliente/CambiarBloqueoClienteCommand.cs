namespace Aplicacion.Clientes.CambiarBloqueoCliente;

/// <summary>Solo el administrador puede bloquear o desbloquear a un cliente.</summary>
public sealed record CambiarBloqueoClienteCommand(Guid Id, bool Bloqueado);
