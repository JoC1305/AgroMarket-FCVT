namespace Aplicacion.Clientes.ObtenerClientes;

/// <summary>Busqueda opcional por cedula o nombre (CU-07 vendedor: Buscar cliente).</summary>
public sealed record ObtenerClientesQuery(string? Busqueda = null);
