using Aplicacion.Abstracciones.Seguridad;
using Dominio.Entidades.Usuarios;

namespace Aplicacion.Tests.Fakes;

/// <summary>Hasher de prueba: no cifra, solo antepone un prefijo.</summary>
internal sealed class HasherFake : IHasherContrasena
{
    public string Hash(string contrasena) => "hash:" + contrasena;

    public bool Verificar(string contrasena, string hash) => hash == "hash:" + contrasena;
}

internal sealed class GeneradorTokenFake : IGeneradorToken
{
    public (string Token, DateTime Expira) Generar(Usuario usuario) => ("token-" + usuario.Id, DateTime.UtcNow.AddHours(1));
}
