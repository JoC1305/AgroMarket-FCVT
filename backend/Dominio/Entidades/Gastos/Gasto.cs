namespace Dominio.Entidades.Gastos;

/// <summary>
/// Gasto operativo del negocio (servicios, transporte, limpieza...).
/// Se usa en los reportes de ingresos y gastos y en el flujo de caja.
/// </summary>
public class Gasto
{
    public Guid Id { get; private set; }

    public DateTime Fecha { get; private set; }

    public string Descripcion { get; private set; } = null!;

    public decimal Monto { get; private set; }

    public CategoriaGasto Categoria { get; private set; }

    public Guid UsuarioId { get; private set; }

    private Gasto()
    {
    }

    private Gasto(string descripcion, decimal monto, CategoriaGasto categoria, Guid usuarioId, DateTime fecha)
    {
        Id = Guid.NewGuid();
        Fecha = fecha == default ? DateTime.UtcNow : fecha;
        Asignar(descripcion, monto, categoria);
        if (usuarioId == Guid.Empty)
        {
            throw new ArgumentException("El usuario es obligatorio.", nameof(usuarioId));
        }

        UsuarioId = usuarioId;
    }

    public static Gasto Crear(string descripcion, decimal monto, CategoriaGasto categoria, Guid usuarioId, DateTime? fecha = null)
    {
        return new Gasto(descripcion, monto, categoria, usuarioId, fecha ?? DateTime.UtcNow);
    }

    public void Actualizar(string descripcion, decimal monto, CategoriaGasto categoria, DateTime? fecha = null)
    {
        Asignar(descripcion, monto, categoria);
        if (fecha.HasValue && fecha.Value != default)
        {
            Fecha = fecha.Value;
        }
    }

    private void Asignar(string descripcion, decimal monto, CategoriaGasto categoria)
    {
        if (string.IsNullOrWhiteSpace(descripcion))
        {
            throw new ArgumentException("La descripcion es obligatoria.", nameof(descripcion));
        }

        if (monto <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(monto), "El monto debe ser mayor que cero.");
        }

        if (!Enum.IsDefined(typeof(CategoriaGasto), categoria))
        {
            throw new ArgumentException("La categoria de gasto no es valida.", nameof(categoria));
        }

        Descripcion = descripcion.Trim();
        Monto = monto;
        Categoria = categoria;
    }
}
