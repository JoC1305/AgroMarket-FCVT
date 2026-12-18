using Aplicacion.Abstracciones.Eventos;
using Aplicacion.Abstracciones.Persistencia;
using Infraestructura.Eventos;
using Infraestructura.Persistencia;
using Infraestructura.Persistencia.Repositorios;
using Infraestructura.Seguridad;
using Aplicacion.Abstracciones.Seguridad;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infraestructura;

public static class DependencyInjection
{
    public static IServiceCollection AgregarInfraestructura(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("AgromarketFCVT");

        services.AddDbContext<ContextoDb>(options => options.UseNpgsql(connectionString));
        services.AddScoped<IRepositorioCategoria, RepositorioCategoria>();
        services.AddScoped<IRepositorioProducto, RepositorioProducto>();
        services.AddScoped<IRepositorioCredito, RepositorioCredito>();
        services.AddScoped<IRepositorioAsientoContable, RepositorioAsientoContable>();
        services.AddScoped<IRepositorioVenta, RepositorioVenta>();
        services.AddScoped<IRepositorioCompra, RepositorioCompra>();
        services.AddScoped<IRepositorioProveedor, RepositorioProveedor>();
        services.AddScoped<IRepositorioPedido, RepositorioPedido>();
        services.AddScoped<IRepositorioMovimientoInventario, RepositorioMovimientoInventario>();
        services.AddScoped<IRepositorioCliente, RepositorioCliente>();
        services.AddScoped<IRepositorioUsuario, RepositorioUsuario>();
        services.AddScoped<IRepositorioGasto, RepositorioGasto>();
        services.AddScoped<IUnidadDeTrabajo, UnidadDeTrabajo>();
        services.Configure<OpcionesJwt>(configuration.GetSection(OpcionesJwt.Seccion));
        services.AddSingleton<IHasherContrasena, HasherContrasena>();
        services.AddSingleton<IGeneradorToken, GeneradorTokenJwt>();
        services.AddScoped<InicializadorBaseDatos>();
        services.AddScoped<IDomainEventDispatcher, DomainEventDispatcher>();

        return services;
    }
}
