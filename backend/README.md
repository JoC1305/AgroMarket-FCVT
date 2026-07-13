# Instrucciones para Codex

## Objetivo

Este repositorio corresponde al backend de AgroMarket, un sistema de gestión para un mini market universitario con módulos de inventario, ventas, compras, créditos, caja y contabilidad.

Antes de implementar cualquier funcionalidad, analiza la estructura existente del proyecto y mantén consistencia con el estilo de código ya implementado.

No generes soluciones que rompan la arquitectura o introduzcan patrones diferentes a los ya utilizados.

---

# Arquitectura

El proyecto utiliza una arquitectura por capas con separación de responsabilidades.

```
API
│
├── Aplicacion
│       │
│       └── Dominio
│
└── Infraestructura
```

Además existen proyectos de soporte:

```
AppHost
│
├── API

ServiceDefaults
│
└── API (Métricas, observabilidad y configuraciones compartidas)
```

La infraestructura contiene la persistencia utilizando Entity Framework Core.

```
ContextoDb

├── Repositorios

└── UnitOfWork
```

Nunca coloques acceso a base de datos fuera de Infraestructura.

---

# Principios

El código debe seguir:

- Clean Architecture
- Domain Driven Design (DDD)
- SOLID
- CQRS
- Result Pattern

Siempre priorizar código mantenible antes que soluciones rápidas.

---

# Lenguaje

Todo el código del proyecto utiliza nombres en español.

Por lo tanto:

- clases
- propiedades
- métodos
- variables
- namespaces
- DTOs
- Commands
- Queries
- Handlers

deben mantenerse en español para conservar la consistencia del proyecto.

---

# Dominio

La lógica del negocio pertenece exclusivamente al Dominio.

Las entidades deben ser ricas en comportamiento.

No convertir las entidades en simples contenedores de datos.

Las modificaciones del estado deben realizarse mediante métodos propios de la entidad.

Siempre respetar las reglas de negocio existentes.

---

# Entidades existentes

Las entidades principales ya fueron diseñadas.

Antes de crear nuevas entidades o modificar una existente:

- revisar la implementación actual
- mantener el mismo estilo
- reutilizar patrones existentes
- evitar duplicar lógica

Las entidades existentes son la referencia principal del proyecto.

---

# CQRS

Toda nueva funcionalidad debe implementarse mediante CQRS.

Las operaciones de escritura se implementan mediante Commands.

Las operaciones de lectura se implementan mediante Queries.

Cada Command o Query debe tener su Handler correspondiente.

Ejemplo:

CrearProductoCommand

CrearProductoCommandHandler

ObtenerProductosQuery

ObtenerProductosQueryHandler

No colocar lógica de negocio dentro de Controllers.

Los Controllers únicamente delegan la ejecución.

---

# Result Pattern

Los casos de uso deben retornar Result o Result<T>.

No utilizar excepciones para representar errores de negocio.

Las excepciones deben reservarse únicamente para errores inesperados.

Siempre devolver errores de dominio mediante Result.

---

# Domain Events

Cuando una operación del dominio represente un hecho importante, utilizar Domain Events.

Ejemplos:

- Venta registrada
- Compra registrada
- Pago recibido
- Crédito cancelado
- Inventario ajustado

Los eventos deben servir para desacoplar procesos relacionados y no para mover lógica fuera del dominio.

---

# Persistencia

La persistencia pertenece únicamente a Infraestructura.

Utilizar:

- Entity Framework Core
- Repositorios
- Unit of Work

No acceder directamente al DbContext desde Aplicación ni desde API.

---

# API

Los Controllers deben ser delgados.

Su única responsabilidad es:

- recibir la petición
- validar el modelo de entrada cuando corresponda
- enviar el Command o Query correspondiente
- retornar la respuesta

Nunca colocar lógica del negocio en la API.

---

# Validaciones

Las reglas del negocio pertenecen al Dominio.

Las validaciones de formato o modelo pueden realizarse en Aplicación.

Nunca confiar únicamente en la validación del cliente.

---

# Contabilidad

Toda operación que tenga impacto financiero debe considerar su efecto contable.

La generación de movimientos contables debe formar parte del flujo de negocio y mantenerse consistente con el resto del dominio.

Nunca implementar procesos que omitan el registro contable cuando corresponda.

---

# Inventario

Toda operación que afecte existencias debe mantener el inventario consistente.

Nunca permitir estados inválidos como stock negativo, salvo que el dominio lo contemple explícitamente.

---

# Estilo de código

Priorizar:

- métodos pequeños
- clases con una sola responsabilidad
- nombres descriptivos
- código legible
- reutilización antes que duplicación

Evitar código innecesariamente complejo.

---

# Antes de implementar cualquier cambio

Verifica siempre:

- ¿Respeta la arquitectura?
- ¿Respeta CQRS?
- ¿Respeta el Result Pattern?
- ¿Respeta el modelo de dominio?
- ¿Existe ya una implementación similar?
- ¿Debe publicarse un Domain Event?
- ¿Debe persistirse mediante un repositorio?
- ¿Debe ejecutarse dentro de una Unit of Work?

Siempre toma como referencia el código existente antes de introducir nuevas implementaciones.