# ViajeSeguro — Frontend EFT

Aplicación React, Vite y Bootstrap para gestión de transporte. Consume exclusivamente el Gateway local del backend.

## Requisitos y arranque

- Node.js compatible con las dependencias del lockfile (recomendado 24.15.0 o superior de la rama 24).
- MySQL y los seis procesos del backend: Gateway 8080, Identidad 8081, Flota 8082, Operaciones 8083, Reportes 8084, Catalogo 8085.
- Mantener la misma clave JWT en todos los servicios backend.

Desde la carpeta frontend:

```powershell
Remove-Item Env:VITE_API_URL -ErrorAction SilentlyContinue
npm ci
npm run dev -- --port 5173 --strictPort
```

Abrir http://localhost:5173. La URL API por defecto es http://localhost:8080/api/v1. Si se modifica, debe seguir apuntando al Gateway. Para mantener el proyecto local no es necesario AWS.

## Perfiles y navegación

- Cliente: resumen, nueva solicitud, viajes propios, detalle, cancelación, calificación, catálogo y perfil.
- Conductor: resumen, viajes asignados, detalle, estados, reporte de incidencia y perfil.
- Administrador: indicadores, usuarios, vehículos, catálogo, combustible, mantenimiento, viajes, asignaciones, incidencias, reportes y perfil.

Usar las cuentas ya existentes de la base MySQL (por ejemplo admin@gmail.com, mosquito@gmail.com y conductor@gmail.com, si la carga de demo está habilitada). Las contraseñas corresponden al backend local.

## Máscaras API

| Módulo | Ruta pública |
| --- | --- |
| Identidad | /acceso, /personas |
| Flota | /unidades, /abastecimiento, /revisiones |
| Operaciones | /reservas, /alertas |
| Reportes | /analitica/indicadores |
| Catálogo | /servicios |

## Pruebas

```powershell
npm test
npm run coverage
npm run build
```

Las pruebas Vitest conservan el mantenedor de usuarios y verifican la comunicación con los alias, validaciones y manejo de sesión. Confirmar con el profesor si Vitest está autorizado en EFT. No confundir pruebas programadas con aprobadas.

## Demostración

1. Ingresar como administrador, revisar usuarios y los mantenedores (crear, consultar, editar, eliminar datos de prueba).
2. Ingresar como cliente, consultar catálogo y solicitar un viaje con fecha futura.
3. Ingresar como administrador, seleccionar la solicitud en Asignaciones y asignar conductor y vehículo.
4. Ingresar como conductor asignado, iniciar viaje, reportar incidencia y finalizar.
5. Ingresar como administrador, resolver incidencia y revisar reportes; exportar CSV.
6. Ingresar como cliente, consultar y calificar el viaje finalizado.
7. Recargar página, comprobar persistencia de sesión y probar acceso a /admin con cliente.

## Límites del backend actual

Las solicitudes aceptan únicamente SR001–SR004; se muestran estos códigos cuando están activos en Catálogo. No se calcula ni cobra automáticamente el precio del viaje. El detalle de cliente/conductor se obtiene de /reservas/mis-viajes. La edición y eliminación de solicitudes pendientes están disponibles para ADMIN; cliente puede cancelar. No se inventaron endpoints para historial de incidencias del conductor, edición de perfil, filtros de reportes por fechas o contacto. Los informes son totales del backend y la exportación CSV se genera en React.
