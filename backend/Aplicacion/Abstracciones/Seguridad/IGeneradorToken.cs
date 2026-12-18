using Dominio.Entidades.Usuarios;

namespace Aplicacion.Abstracciones.Seguridad;

public interface IGeneradorToken
{
    (string Token, DateTime Expira) Generar(Usuario usuario);
}
