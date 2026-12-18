namespace Aplicacion.Abstracciones.Seguridad;

public interface IHasherContrasena
{
    string Hash(string contrasena);

    bool Verificar(string contrasena, string hash);
}
