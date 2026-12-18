using System.Security.Claims;
using System.Text;
using Aplicacion.Abstracciones.Seguridad;
using Dominio.Entidades.Usuarios;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Infraestructura.Seguridad;

public sealed class GeneradorTokenJwt(IOptions<OpcionesJwt> opciones) : IGeneradorToken
{
    public (string Token, DateTime Expira) Generar(Usuario usuario)
    {
        var config = opciones.Value;
        var expira = DateTime.UtcNow.AddHours(config.HorasExpiracion);
        var credenciales = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config.Clave)), SecurityAlgorithms.HmacSha256);

        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = config.Emisor,
            Audience = config.Audiencia,
            Expires = expira,
            SigningCredentials = credenciales,
            Subject = new ClaimsIdentity(
            [
                new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, usuario.Email),
                new Claim(JwtRegisteredClaimNames.Name, usuario.Nombre),
                new Claim(ClaimTypes.Role, usuario.Rol.ToString()),
            ]),
        };

        return (new JsonWebTokenHandler().CreateToken(descriptor), expira);
    }
}
