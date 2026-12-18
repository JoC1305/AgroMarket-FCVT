using Aplicacion.Tests.Fakes;
using Aplicacion.Usuarios.ActualizarUsuario;
using Aplicacion.Usuarios.CrearUsuario;
using Aplicacion.Usuarios.IniciarSesion;
using Dominio.Entidades.Usuarios;
using Xunit;

namespace Aplicacion.Tests.Usuarios;

public sealed class UsuariosTests
{
    private readonly HasherFake hasher = new();

    private Usuario NuevoUsuario(string email, RolUsuario rol = RolUsuario.Vendedor, string contrasena = "secreto1") =>
        Usuario.Crear("Usuario", email, hasher.Hash(contrasena), rol);

    [Fact]
    public async Task IniciarSesion_CredencialesValidas_DevuelveTokenYRegistraAcceso()
    {
        var usuario = NuevoUsuario("vendedor@agromarket.com");
        var handler = new IniciarSesionCommandHandler(new RepositorioUsuarioFake(usuario), hasher, new GeneradorTokenFake(), new UnidadDeTrabajoFake());

        var result = await handler.Handle(new IniciarSesionCommand("Vendedor@AgroMarket.com ", "secreto1"), TestContext.Current.CancellationToken);

        Assert.True(result.EsExitoso);
        Assert.Equal("token-" + usuario.Id, result.Valor!.Token);
        Assert.Equal((int)RolUsuario.Vendedor, result.Valor.Usuario.Rol);
        Assert.NotNull(usuario.UltimoAcceso);
    }

    [Fact]
    public async Task IniciarSesion_ContrasenaIncorrecta_RetornaCredencialesInvalidas()
    {
        var handler = new IniciarSesionCommandHandler(new RepositorioUsuarioFake(NuevoUsuario("a@b.com")), hasher, new GeneradorTokenFake(), new UnidadDeTrabajoFake());

        var result = await handler.Handle(new IniciarSesionCommand("a@b.com", "otra"), TestContext.Current.CancellationToken);

        Assert.Equal("Usuario.CredencialesInvalidas", result.Error.Codigo);
    }

    [Fact]
    public async Task IniciarSesion_UsuarioInactivo_DeniegaAcceso()
    {
        var usuario = NuevoUsuario("a@b.com");
        usuario.Desactivar();
        var handler = new IniciarSesionCommandHandler(new RepositorioUsuarioFake(usuario), hasher, new GeneradorTokenFake(), new UnidadDeTrabajoFake());

        var result = await handler.Handle(new IniciarSesionCommand("a@b.com", "secreto1"), TestContext.Current.CancellationToken);

        Assert.Equal("Usuario.Inactivo", result.Error.Codigo);
    }

    [Fact]
    public async Task CrearUsuario_EmailDuplicado_RetornaFallo()
    {
        var repo = new RepositorioUsuarioFake(NuevoUsuario("a@b.com"));
        var handler = new CrearUsuarioCommandHandler(repo, hasher, new UnidadDeTrabajoFake());

        var result = await handler.Handle(new CrearUsuarioCommand("Otro", "A@B.com", "secreto1", RolUsuario.Vendedor), TestContext.Current.CancellationToken);

        Assert.Equal("Usuario.EmailDuplicado", result.Error.Codigo);
        Assert.Single(repo.Usuarios);
    }

    [Fact]
    public async Task CrearUsuario_GuardaLaContrasenaConHash()
    {
        var repo = new RepositorioUsuarioFake();
        var handler = new CrearUsuarioCommandHandler(repo, hasher, new UnidadDeTrabajoFake());

        var result = await handler.Handle(new CrearUsuarioCommand("Nuevo", "nuevo@b.com", "secreto1", RolUsuario.Vendedor), TestContext.Current.CancellationToken);

        Assert.True(result.EsExitoso);
        Assert.NotEqual("secreto1", repo.Usuarios[0].HashContrasena);
        Assert.True(hasher.Verificar("secreto1", repo.Usuarios[0].HashContrasena));
    }

    [Fact]
    public async Task ActualizarUsuario_NoPermiteQuitarAlUltimoAdministrador()
    {
        var admin = NuevoUsuario("admin@b.com", RolUsuario.Administrador);
        var handler = new ActualizarUsuarioCommandHandler(new RepositorioUsuarioFake(admin), hasher, new UnidadDeTrabajoFake());

        var result = await handler.Handle(
            new ActualizarUsuarioCommand(admin.Id, admin.Nombre, admin.Email, RolUsuario.Vendedor, null, null, true),
            TestContext.Current.CancellationToken
        );

        Assert.Equal("Usuario.UltimoAdministrador", result.Error.Codigo);
        Assert.Equal(RolUsuario.Administrador, admin.Rol);
    }
}
