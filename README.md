# ViajeSeguro — SmartRoute | Frontend EFT

**Equipo:** PeakPulse  
**Integrantes:** Valentín y Lucas  
**Evaluación:** Examen Final Transversal – Desarrollo Fullstack II (DSY1104)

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
| Catálogo | /tarifario, /servicios |

## Pruebas

```powershell
npm test
npm run coverage
npm run build
```

Utilizamos Vitest y React Testing Library para verificar el mantenedor de usuarios, las solicitudes REST, las validaciones y el manejo de sesión. En la ejecución final registrada aprobamos 32 pruebas en cinco archivos. La cobertura V8 fue de 28,22% de sentencias, 20,11% de ramas, 19,26% de funciones y 30,75% de líneas. Incluimos el informe HTML en `coverage/index.html`. Las pruebas automatizadas no abarcan todo el código; complementamos los resultados con comprobaciones manuales.

## Demostración

1. Ingresar como administrador, revisar usuarios y los mantenedores (crear, consultar, editar, eliminar datos de prueba).
2. Ingresar como cliente, consultar catálogo y solicitar un viaje con fecha futura.
3. Ingresar como administrador, seleccionar la solicitud en Asignaciones y asignar conductor y vehículo.
4. Ingresar como conductor asignado, iniciar viaje, reportar incidencia y finalizar.
5. Ingresar como administrador, resolver incidencia y revisar reportes; exportar CSV.
6. Ingresar como cliente, consultar y calificar el viaje finalizado.
7. Recargar página, comprobar persistencia de sesión y probar acceso a /admin con cliente.

## Alcance y cálculo de tarifas

Las solicitudes muestran los tipos de servicio activos del catálogo y requieren una distancia estimada de al menos 0,1 km. El backend calcula y almacena el costo estimado según el precio base y el precio por kilómetro del servicio activo. No se realiza un cobro electrónico. El detalle de cliente/conductor se obtiene de `/reservas/mis-viajes`. La edición y eliminación de solicitudes pendientes están disponibles para ADMIN; el cliente puede cancelar según las reglas del backend. Los reportes son acumulados y la exportación CSV se genera en React. No implementamos GPS en tiempo real, facturación ni reportes por rango de fechas.

Repositorio backend: [BackEnd_ViajeSeguro](https://github.com/AmoQueso48/BackEnd_ViajeSeguro).
