namespace Dominio.Entidades.Contabilidad;

/// <summary>
/// Plan de cuentas basico del AgroMarket. Las cuentas se crean con identificadores fijos
/// (datos semilla) para que ventas, compras, creditos y gastos generen sus asientos
/// sin que el usuario tenga que escoger las cuentas en cada operacion.
/// </summary>
public static class CuentasPredeterminadas
{
    public static readonly Guid CajaBancos = Guid.Parse("0b6f1c3e-1a2b-4c5d-8e9f-000000000101");
    public static readonly Guid ClientesPorCobrar = Guid.Parse("0b6f1c3e-1a2b-4c5d-8e9f-000000000102");
    public static readonly Guid Inventario = Guid.Parse("0b6f1c3e-1a2b-4c5d-8e9f-000000000103");
    public static readonly Guid ProveedoresPorPagar = Guid.Parse("0b6f1c3e-1a2b-4c5d-8e9f-000000000201");
    public static readonly Guid Ventas = Guid.Parse("0b6f1c3e-1a2b-4c5d-8e9f-000000000401");
    public static readonly Guid GastosOperativos = Guid.Parse("0b6f1c3e-1a2b-4c5d-8e9f-000000000501");

    public static IReadOnlyCollection<(Guid Id, string Codigo, string Nombre, TipoCuenta Tipo)> Todas { get; } =
    [
        (CajaBancos, "1.1.01", "Caja y bancos", TipoCuenta.Activo),
        (ClientesPorCobrar, "1.1.02", "Clientes por cobrar", TipoCuenta.Activo),
        (Inventario, "1.1.03", "Inventario de mercaderia", TipoCuenta.Activo),
        (ProveedoresPorPagar, "2.1.01", "Proveedores por pagar", TipoCuenta.Pasivo),
        (Ventas, "4.1.01", "Ventas", TipoCuenta.Ingreso),
        (GastosOperativos, "5.1.01", "Gastos operativos", TipoCuenta.Gasto),
    ];
}
