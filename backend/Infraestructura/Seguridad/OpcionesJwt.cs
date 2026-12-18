namespace Infraestructura.Seguridad;

public sealed class OpcionesJwt
{
    public const string Seccion = "Jwt";

    /// <summary>Clave simetrica de al menos 32 caracteres. En produccion se define por variable de entorno (Jwt__Clave).</summary>
    public string Clave { get; set; } = string.Empty;

    public string Emisor { get; set; } = "AgroMarket-FCVT";

    public string Audiencia { get; set; } = "AgroMarket-FCVT-Web";

    public int HorasExpiracion { get; set; } = 8;
}
