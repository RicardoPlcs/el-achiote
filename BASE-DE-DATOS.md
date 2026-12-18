# Plan para la base de datos

La página ya está lista para conectarse, pero **todavía no hay servidor ni base de datos**. El camino será:

Angular → API (Node.js y Express) → MongoDB Atlas

El navegador nunca se conecta directo a MongoDB: la contraseña quedaría a la vista de cualquiera.

## Qué cambia en Angular

1. Crear `src/app/servicios/almacen-api.ts` con `class AlmacenApi extends Almacen`, que llame a la API con `HttpClient`. TypeScript marca como error cualquier operación que falte.
2. En `src/app/app.config.ts`, agregar `provideHttpClient()` y cambiar `AlmacenLocal` por `AlmacenApi`.
3. Agregar la pantalla de inicio de sesión del panel.
4. Quitar los avisos de "versión de prueba", `registrarTarjeta` y `borrarTodo`.

Las pantallas no se tocan: ya esperan la respuesta, bloquean el botón mientras tanto y muestran el error si algo falla. Para que un error de la API se lea tal cual, lánzalo como `ErrorDeDatos`.

## Colecciones

La forma exacta de cada documento está en `src/app/datos/modelos.ts`.

| Colección | Guarda | Índices |
| --- | --- | --- |
| `menu` | Precio y disponibilidad por platillo | `id` único |
| `clientes` | Código, nombre, teléfono y clave del QR | `codigo` único |
| `movimientos` | Compras y canjes | `ticket` único y parcial (solo si existe); `codigo` con `fecha` |
| `pedidos` | Pedidos con copia de nombres y precios | `folio` único; `estado` con `fecha` |
| `pases` | QR ya usados | `firma` único; `vence` con TTL para que se borren solos |
| `contadores` | Último folio | |
| `empleados` | Usuario y contraseña cifrada con bcrypt o argon2 | `usuario` único |

## Rutas de la API

| Operación en `Almacen` | Ruta | Quién |
| --- | --- | --- |
| `menu` | `GET /api/menu` | Todos |
| `modificarPlatillo` | `PATCH /api/menu/:id` | Empleado |
| `restaurarMenu` | `DELETE /api/menu` | Empleado |
| `sacarTarjeta` | `POST /api/tarjetas`, devuelve código y clave | Todos |
| `miCodigo`, mis movimientos | `GET /api/tarjetas/mia` | Dueño de la tarjeta |
| `clientes`, `movimientos` | `GET /api/clientes`, `GET /api/movimientos` | Empleado |
| `revisar` | `POST /api/pases/revisar` | Empleado |
| `sumarCompra` | `POST /api/compras` | Empleado |
| `canjear` | `POST /api/canjes` | Empleado |
| `deshacer` | `DELETE /api/movimientos/:id` | Empleado |
| `crearPedido` | `POST /api/pedidos` | Todos |
| `pedidos` | `GET /api/pedidos` | Empleado |
| `cambiarPedido` | `PATCH /api/pedidos/:folio` | Empleado |
| (nueva) | `POST /api/sesion`, `DELETE /api/sesion` | Empleado |

## Reglas que debe cumplir el servidor

`almacen-local.ts` ya las aplica y sirve de guía, pero en el navegador se pueden alterar. En el servidor:

- Calcula el total del pedido y los puntos. No acepta precios ni puntos que mande el navegador.
- Comprueba la firma del QR con su propio reloj y la clave guardada. La firma es HMAC-SHA256 de `codigo.periodo`, los primeros 8 bytes en hexadecimal (`pase.ts`).
- Gasta el QR y hace el canje en una transacción, para que dos cajas no canjeen el mismo saldo.
- Marca un pedido como entregado solo si no estaba terminado, y suma los puntos en la misma transacción.
- Entrega la `clave` de una tarjeta solo al crearla. Nunca la incluye en las listas.
- Pide sesión de empleado en todo lo marcado como "Empleado" y limita los intentos por minuto en las rutas abiertas.

## Contraseñas

Van en un archivo `.env` del servidor, que Git ya ignora. Nunca en el código de Angular ni en GitHub, porque el repositorio es público.

```
MONGODB_URI=
CLAVE_DE_SESION=
ORIGEN_PERMITIDO=https://ricardoplcs.github.io
```

GitHub Pages solo sirve archivos, así que la API necesita su propio alojamiento.

## Antes de empezar

- Los datos de prueba guardados en los navegadores no se pasan a la base.
- Se van a guardar nombres y teléfonos: el negocio necesita un aviso de privacidad.
