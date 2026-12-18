# El Achiote

**Ver la página:** https://ricardoplcs.github.io/el-achiote/

Sitio web de El Achiote, hecho con Angular 22 y TypeScript. No usa base de datos.

## Abrirlo en tu computadora

En Windows, haz doble clic en `INICIAR.bat`: instala Node.js si falta, descarga las librerías y abre la página. A mano:

Necesitas Node.js 22.22.3 o una versión más nueva de la serie 22, o bien 24.15 en adelante.

```bash
npm install
npm start
```

Abre http://localhost:4200. Para generar la versión que se sube a un servidor usa `npm run build`; queda en `dist/el-achiote/browser`.

## Qué cambiar primero

| Qué | Dónde |
| --- | --- |
| Teléfono, WhatsApp, redes, dirección y horario | `src/app/datos/negocio.ts` |
| Platillos y precios (precios y descripciones son de ejemplo) | `src/app/datos/menu.ts` |
| Valor de los puntos y recompensas (de ejemplo) | `src/app/datos/puntos.ts` |
| Fotos de los platillos (provisionales, de Wikimedia Commons) | `public/img` y `src/app/datos/fotos.ts` |
| Colores y tipografía | `src/styles.css` |

Los botones de WhatsApp y redes aparecen solos cuando llenas su dato. Cuando los precios sean reales, pon `PRECIOS_DE_EJEMPLO` en `false`.

## Puntos y panel (sin base de datos)

- `#mis-puntos`: el cliente saca su tarjeta con QR y ve su saldo.
- `#panel`: el negocio escanea tarjetas, suma y canjea puntos, atiende pedidos y cambia precios.

Todo se guarda en el navegador. Para probarlo completo, abre las dos pantallas en dos pestañas del mismo navegador: se actualizan entre sí. Desde otro dispositivo no se comparten datos. El panel no tiene contraseña, así que **no publiques esta versión para uso real** hasta tener servidor.

Contra el abuso:

- El QR del cliente cambia cada 30 segundos, va firmado y solo sirve una vez. Es obligatorio para canjear.
- Cada compra pide el número de ticket, que no se puede repetir, y hay un máximo de compras por día (`datos/puntos.ts`).
- Estas revisiones corren en el navegador y sirven para la demostración. Con base de datos deben hacerse en el servidor.

Google Wallet: se guarda una imagen con el código fijo, que solo sirve para sumar puntos. El botón oficial requiere cuenta de emisor y un JWT firmado en el servidor. En iPhone la opción no aparece.

La cámara solo funciona en `localhost` o con `https`.

## Publicación en GitHub Pages

Cada cambio en la rama `main` se publica solo en https://ricardoplcs.github.io/el-achiote/ con `.github/workflows/publicar.yml`.

## Organización

- `src/app/puntos`: tarjeta del cliente, QR y lector.
- `src/app/panel`: pantallas del negocio.
- `src/app/secciones`: un componente por cada parte de la página.
- `src/app/servicios`: almacén de datos, menú, pedido, puntos y horario.
- `src/app/datos`: la información del negocio.
- `herramientas/ilustraciones.py`: genera los dibujos SVG de los platillos.

## Cuando agregues la base de datos

Todo lo que se guarda pasa por `src/app/servicios/almacen.ts`. Hoy lo cumple `almacen-local.ts` (navegador). El plan completo, con colecciones, rutas y reglas del servidor, está en [BASE-DE-DATOS.md](BASE-DE-DATOS.md).
