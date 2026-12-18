using Aplicacion.Abstracciones.Seguridad;
using Dominio.Entidades.Categoria;
using Dominio.Entidades.Usuarios;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Infraestructura.Persistencia;

/// <summary>
/// Aplica las migraciones pendientes y crea los datos minimos para usar el sistema:
/// un administrador inicial y las categorias base de productos.
/// Credenciales del administrador inicial: seccion "AdministradorInicial" de la configuracion.
/// </summary>
public sealed class InicializadorBaseDatos(
    ContextoDb contextoDb,
    IHasherContrasena hasher,
    IConfiguration configuration,
    ILogger<InicializadorBaseDatos> logger
)
{
    private static readonly (string Nombre, string Descripcion)[] CategoriasBase =
    [
        ("Agricola", "Insumos y productos de la finca de la universidad"),
        ("Lacteos", "Leche, yogurt, queso y derivados"),
        ("Bebidas", "Bebidas y jugos"),
        ("Snacks", "Productos ligeros y golosinas"),
        ("Postres", "Dulces y postres"),
    ];

    public async Task InicializarAsync(CancellationToken cancellationToken = default)
    {
        await contextoDb.Database.MigrateAsync(cancellationToken);

        if (!await contextoDb.Usuarios.AnyAsync(cancellationToken))
        {
            var seccion = configuration.GetSection("AdministradorInicial");
            var email = seccion["Email"] ?? "admin@agromarket.com";
            var contrasena = seccion["Contrasena"] ?? "Admin123*";
            var nombre = seccion["Nombre"] ?? "Administrador";

            contextoDb.Usuarios.Add(Usuario.Crear(nombre, email, hasher.Hash(contrasena), RolUsuario.Administrador));
            logger.LogWarning("Se creo el administrador inicial {Email}. Cambie la contrasena despues del primer ingreso.", email);
        }

        if (!await contextoDb.Categorias.AnyAsync(cancellationToken))
        {
            contextoDb.Categorias.AddRange(CategoriasBase.Select(c => Categoria.Crear(c.Nombre, c.Descripcion)));
        }

        await contextoDb.SaveChangesAsync(cancellationToken);
    }
}
