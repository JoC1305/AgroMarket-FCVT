# Prueba de punta a punta de la API de AgroMarket FCVT.
# Ejecutar con la API en marcha sobre una base de datos NUEVA (crea usuarios, productos, compras y ventas):
#   python3 backend/pruebas-integracion/prueba_api.py
# Variable opcional AGROMARKET_API (por defecto http://localhost:5005/api).
import json, urllib.request, sys
import os
BASE = os.environ.get("AGROMARKET_API", "http://localhost:5005/api")
fallos = 0
def req(metodo, ruta, cuerpo=None, token=None):
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    r = urllib.request.Request(BASE + ruta, data=datos, method=metodo)
    r.add_header("Content-Type", "application/json")
    if token: r.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(r) as resp:
            t = resp.read().decode(); return resp.status, (json.loads(t) if t else None)
    except urllib.error.HTTPError as e:
        t = e.read().decode(); return e.code, (json.loads(t) if t else None)
def ok(cond, msg):
    global fallos
    print(("  OK   " if cond else "  FALLO ") + msg)
    if not cond: fallos += 1

print("Autenticacion")
s, r = req("POST", "/auth/login", {"email": "admin@agromarket.com", "contrasena": "mala"})
ok(s == 401 and r["codigo"] == "Usuario.CredencialesInvalidas", "credenciales incorrectas -> 401")
s, r = req("POST", "/auth/login", {"email": "ADMIN@agromarket.com", "contrasena": "Admin123*"})
ok(s == 200 and r["usuario"]["rol"] == 1, "login administrador")
adm = r["token"]
s, r = req("GET", "/usuarios", token=adm); ok(s == 200 and len(r) >= 1, "listar usuarios")
s, r = req("POST", "/usuarios", {"nombre": "Vendedor Prueba", "email": "vende@agromarket.com", "contrasena": "Vende123", "rol": 2, "cedula": "1311111111"}, adm)
ok(s == 201, f"crear vendedor {s} {r}")
idVend = r["id"]
s, r = req("POST", "/usuarios", {"nombre": "Otro", "email": "vende@agromarket.com", "contrasena": "Vende123", "rol": 2}, adm)
ok(s == 400 and r["codigo"] == "Usuario.EmailDuplicado", "usuario duplicado")
s, r = req("POST", "/auth/login", {"email": "vende@agromarket.com", "contrasena": "Vende123"}); ven = r["token"]
ok(s == 200 and r["usuario"]["rol"] == 2, "login vendedor")
s, r = req("GET", "/usuarios", token=ven); ok(s == 403, "vendedor no puede ver usuarios (403)")
s, r = req("GET", "/productos"); ok(s == 401, "sin token -> 401")

print("Inventario")
s, cats = req("GET", "/categorias", token=adm); ok(s == 200 and len(cats) >= 5, "categorias semilla")
cat = cats[0]["id"]
s, r = req("POST", "/productos", {"codigoBarras": "7861000000017", "nombre": "Queso fresco", "precioCompra": 2.5, "precioVenta": 3.5, "idCategoria": cat, "descripcion": "1 lb", "stock": 10, "stockMinimo": 3}, ven)
ok(s == 201, f"vendedor crea producto {s} {r}"); prod = r["id"]
s, r = req("POST", "/productos", {"codigoBarras": "7861000000017", "nombre": "Dup", "precioCompra": 1, "precioVenta": 2, "idCategoria": cat, "stock": 1, "stockMinimo": 0}, adm)
ok(s == 400, "producto con codigo duplicado rechazado")
s, r = req("DELETE", f"/productos/{prod}", token=ven); ok(s == 403, "vendedor no elimina productos")

print("Proveedores y compras")
s, r = req("POST", "/proveedores", {"nombre": "Lacteos del Valle", "telefono": "0990000000", "correo": "lv@x.com", "ruc": "1390000000001", "suministros": ["Lacteos", "lacteos", "Quesos"]}, adm)
ok(s == 201, "crear proveedor"); prov = r["id"]
s, r = req("GET", "/proveedores", token=adm); p = [x for x in r if x["id"] == prov][0]
ok(p["suministros"] == ["Lacteos", "Quesos"] and p["ruc"] == "1390000000001", "suministros sin duplicados y ruc")
s, r = req("PATCH", f"/proveedores/{prov}/estado", {"activo": False}, ven); ok(s == 403, "vendedor no activa ni desactiva proveedores")
s, r = req("POST", "/compras", {"proveedorId": prov, "fechaEntrega": "2026-12-20T00:00:00Z", "detalles": [
    {"productoId": prod, "cantidad": 5, "precioCompra": 2.5, "nombreProducto": "Queso fresco"},
    {"productoId": None, "cantidad": 4, "precioCompra": 1.0, "nombreProducto": "Yogurt natural", "codigoBarras": "7861000000024"}]}, ven)
ok(s == 201, f"registrar compra pendiente {s} {r}"); comp = r["id"]
s, c = req("GET", f"/compras/{comp}", token=adm); ok(c["estado"] == "Pendiente" and c["total"] == 16.5, "compra pendiente total 16.5")
s, r = req("GET", f"/productos/{prod}", token=adm); ok(r["stock"] == 10, "stock no cambia con compra pendiente")
s, r = req("PUT", f"/compras/{comp}", {"proveedorId": prov, "fechaEntrega": None, "detalles": [
    {"productoId": prod, "cantidad": 6, "precioCompra": 2.5, "nombreProducto": "Queso fresco"},
    {"productoId": None, "cantidad": 4, "precioCompra": 1.0, "nombreProducto": "Yogurt natural", "codigoBarras": "7861000000024"}]}, adm)
ok(s == 204, f"editar compra pendiente {s} {r}")
s, r = req("POST", "/productos", {"codigoBarras": "7861000000024", "nombre": "Yogurt natural", "precioCompra": 1, "precioVenta": 1.5, "idCategoria": cat, "stock": 0, "stockMinimo": 2}, adm); yog = r["id"]
s, r = req("PATCH", f"/compras/{comp}/estado", {"estado": "Entregado"}, ven); ok(s == 204, f"marcar entregado {s} {r}")
s, r = req("GET", f"/productos/{prod}", token=adm); ok(r["stock"] == 16, f"stock sube al entregar (16) -> {r['stock']}")
s, r = req("GET", f"/productos/{yog}", token=adm); ok(r["stock"] == 4, "detalle sin producto se enlaza por codigo de barras (4)")
s, r = req("PATCH", f"/compras/{comp}/estado", {"estado": "Pendiente"}, adm); ok(s == 400, "transicion Entregado->Pendiente no permitida")
s, r = req("PUT", f"/compras/{comp}", {"proveedorId": prov, "detalles": [{"productoId": prod, "cantidad": 1, "precioCompra": 2.5}]}, adm); ok(s == 400, "no se edita compra entregada")

print("Clientes")
s, r = req("POST", "/clientes", {"cedula": "1312345678", "nombre": "Maria Lopez", "telefono": "0991234567", "correo": "m@x.com"}, ven); ok(s == 201, "vendedor registra cliente"); cli = r["id"]
s, r = req("POST", "/clientes", {"cedula": "1312345678", "nombre": "Otra"}, ven); ok(s == 400, "cedula duplicada")
s, r = req("GET", "/clientes?busqueda=maria", token=ven); ok(len(r) == 1, "buscar cliente por nombre")
s, r = req("PATCH", f"/clientes/{cli}/bloqueo", {"bloqueado": True}, ven); ok(s == 403, "vendedor no bloquea clientes")

print("Ventas y creditos")
s, r = req("POST", "/ventas", {"metodoPago": "Efectivo", "esCredito": False, "detalles": [{"productoId": prod, "cantidad": 2, "precioUnitario": 3.5}]}, ven)
ok(s == 201, f"venta al contado {s} {r}"); v1 = r["id"]
s, r = req("GET", f"/ventas/{v1}", token=ven)
ok(r["estado"] == "Completada" and r["numeroFactura"].startswith("FACT-") and r["total"] == 7, "venta completada con factura")
s, r = req("POST", "/ventas", {"metodoPago": "Credito", "esCredito": True, "detalles": [{"productoId": prod, "cantidad": 1, "precioUnitario": 3.5}]}, ven)
ok(s == 400 and r["codigo"] == "Venta.ClienteRequerido", "credito sin cliente rechazado")
s, r = req("POST", "/ventas", {"metodoPago": "Efectivo", "detalles": [{"productoId": prod, "cantidad": 999, "precioUnitario": 3.5}]}, ven)
ok(s == 400, "stock insuficiente rechazado")
s, r = req("POST", "/ventas", {"metodoPago": "Credito", "esCredito": True, "clienteId": cli, "detalles": [{"productoId": prod, "cantidad": 4, "precioUnitario": 3.5}]}, ven)
ok(s == 201, f"venta a credito {s} {r}"); v2 = r["id"]
s, cr = req("GET", f"/creditos?clienteId={cli}", token=ven)
ok(len(cr) == 1 and cr[0]["montoOriginal"] == 14 and cr[0]["estado"] == "Pendiente", "credito creado automaticamente")
credito = cr[0]["id"]
s, r = req("PUT", f"/ventas/{v2}", {"metodoPago": "Credito", "esCredito": True, "clienteId": cli, "detalles": [{"productoId": prod, "cantidad": 5, "precioUnitario": 3.5}]}, ven)
ok(s == 204, "editar venta a credito sin pagos")
s, r = req("GET", f"/creditos/{credito}", token=ven); ok(r["montoOriginal"] == 17.5, "credito ajustado a 17.5")
s, r = req("POST", f"/creditos/{credito}/pagos", {"monto": 100, "observacion": "x"}, ven); ok(s == 400 and r["codigo"] == "Credito.MontoExcedido", "pago mayor a la deuda rechazado")
s, r = req("POST", f"/creditos/{credito}/pagos", {"monto": 7.5, "metodoPago": "Efectivo", "observacion": "Abono 1"}, ven); ok(s == 204, "abono parcial")
s, r = req("GET", f"/creditos/{credito}", token=ven); ok(r["estado"] == "Parcial" and r["saldoPendiente"] == 10 and r["montoPagado"] == 7.5 and len(r["pagos"]) == 1, "saldo 10 y estado Parcial")
s, r = req("PUT", f"/ventas/{v2}", {"metodoPago": "Credito", "esCredito": True, "clienteId": cli, "detalles": [{"productoId": prod, "cantidad": 1, "precioUnitario": 3.5}]}, ven)
ok(s == 400 and r["codigo"] == "Venta.CreditoConPagos", "no se edita venta a credito con pagos")
s, r = req("DELETE", f"/ventas/{v2}", token=adm); ok(s == 400, "no se cancela venta a credito con pagos")
s, r = req("POST", f"/creditos/{credito}/pagos", {"monto": 10}, adm); ok(s == 204, "pago total")
s, r = req("GET", f"/creditos/{credito}", token=adm); ok(r["estado"] == "Cancelado" and r["saldoPendiente"] == 0, "credito pagado")
s, r = req("DELETE", f"/clientes/{cli}", token=adm); ok(s == 400, "no se elimina cliente con ventas")
s, r = req("PATCH", f"/clientes/{cli}/bloqueo", {"bloqueado": True}, adm); ok(s == 204, "admin bloquea cliente")
s, r = req("POST", "/ventas", {"metodoPago": "Credito", "esCredito": True, "clienteId": cli, "detalles": [{"productoId": prod, "cantidad": 1, "precioUnitario": 3.5}]}, ven)
ok(s == 400 and r["codigo"] == "Cliente.Bloqueado", "cliente bloqueado no compra a credito")
s, r = req("GET", f"/productos/{prod}", token=adm); antes = r["stock"]
s, r = req("DELETE", f"/ventas/{v1}", token=ven); ok(s == 403, "vendedor no cancela ventas")
s, r = req("DELETE", f"/ventas/{v1}", token=adm); ok(s == 204, "admin cancela venta al contado")
s, r = req("GET", f"/productos/{prod}", token=adm); ok(r["stock"] == antes + 2, "stock devuelto al cancelar")
s, r = req("GET", "/ventas", token=adm); ok(all(v["id"] != v1 for v in r), "ventas canceladas ocultas por defecto")
s, r = req("GET", "/ventas?incluirCanceladas=true", token=adm); ok(any(v["id"] == v1 and v["estado"] == "Cancelada" for v in r), "incluirCanceladas")

print("Gastos y kardex")
s, r = req("POST", "/gastos", {"descripcion": "Luz electrica", "monto": 25.4, "categoria": "Operativo"}, adm); ok(s == 201, f"registrar gasto {s} {r}")
s, r = req("POST", "/gastos", {"descripcion": "x", "monto": 1, "categoria": "Operativo"}, ven); ok(s == 403, "vendedor no registra gastos")
s, r = req("GET", "/gastos", token=adm); ok(len(r) == 1 and r[0]["usuarioId"] != "00000000-0000-0000-0000-000000000000", "gasto con usuario de la sesion")
s, mov = req("GET", f"/movimientos-inventario?productoId={prod}", token=adm)
s, p = req("GET", f"/productos/{prod}", token=adm)
ok(mov[-1]["stockResultante"] == p["stock"] and mov[0]["stockAnterior"] == 10, f"kardex consistente ({mov[0]['stockAnterior']} -> {mov[-1]['stockResultante']})")
ok(all(m["stockResultante"] - m["stockAnterior"] == (m["cantidad"] if m["tipo"] in ("Entrada", "AjusteEntrada") else -m["cantidad"]) for m in mov), "cada movimiento cuadra")

print("Usuarios")
s, r = req("PUT", f"/usuarios/{idVend}", {"nombre": "Vendedor Prueba", "email": "vende@agromarket.com", "rol": 2, "activo": False}, adm); ok(s == 204, "desactivar vendedor")
s, r = req("POST", "/auth/login", {"email": "vende@agromarket.com", "contrasena": "Vende123"}); ok(s == 401 and r["codigo"] == "Usuario.Inactivo", "usuario inactivo no ingresa")
s, us = req("GET", "/usuarios", token=adm); admin = [u for u in us if u["rol"] == 1][0]
s, r = req("PUT", f"/usuarios/{admin['id']}", {"nombre": admin["nombre"], "email": admin["email"], "rol": 2, "activo": True}, adm); ok(s == 400 and r["codigo"] == "Usuario.UltimoAdministrador", "no se quita el ultimo administrador")
s, r = req("DELETE", f"/usuarios/{admin['id']}", token=adm); ok(s == 400, "no se elimina a si mismo")
s, r = req("DELETE", f"/usuarios/{idVend}", token=adm); ok(s == 400 and r["codigo"] == "Usuario.TieneVentas", "usuario con ventas no se elimina")

print(f"\n{'TODO OK' if fallos == 0 else str(fallos) + ' FALLOS'}")
sys.exit(1 if fallos else 0)
