# ViajeSeguro – SmartRoute | Frontend

Equipo PeakPulse · Desarrollo Fullstack II · Evaluación parcial 3

SmartRoute es nuestra aplicación web para la gestión de viajes y flota de ViajeSeguro. En esta parcial reutilizamos las pantallas de React y las conectamos con Spring Boot y MySQL. La aplicación cuenta con tres perfiles y se encuentra alojada en una instancia privada de AWS EC2.

## Funciones

- Cliente: registro, solicitud de viajes, búsqueda, filtros, estado, cancelación de solicitudes pendientes y calificación.
- Conductor: orden asignada, inicio y finalización del viaje y reporte de novedades.
- Administrador: asignación de recursos, gestión de flota, mantenimiento por kilometraje, combustible y reportes.

## Tecnologías y estructura

React, JavaScript/JSX, Vite, Bootstrap, React Router, fetch y Vitest. `src/pages` contiene los portales; `src/components`, los componentes y rutas protegidas; `src/services/api.js`, la comunicación REST. La sesión se conserva con JWT y localStorage, y los permisos se comprueban en el backend.

## Instalación local

Requisitos: Git, Node.js LTS compatible con Vite 8, npm, navegador y [backend](https://github.com/AmoQueso48/BackEnd_ViajeSeguro) ejecutándose.

```powershell
git clone https://github.com/AmoQueso48/FrontEnd_ViajeSeguro.git
cd FrontEnd_ViajeSeguro
npm ci --include=dev
npm run dev -- --port 5173 --strictPort
```

Abrir http://localhost:5173. La API predeterminada es `http://localhost:8080/api/v1`; se puede configurar `VITE_API_URL` antes de iniciar Vite.

Cuentas locales: mosquito@gmail.com, conductor@gmail.com, conductor2@gmail.com y admin@gmail.com, con contraseña `123456` únicamente en local. Seleccionar el perfil correspondiente. En EC2 se utilizan credenciales privadas diferentes.

## Testing

```powershell
npm test
npm run build
```

Vitest incluye seis pruebas del servicio API con mocks de fetch: sesión, token, registro, rechazo 403, cancelación y combustible. Las pruebas archivadas de la parcial anterior no forman parte de la suite actual. La compilación genera `dist`.

## Despliegue en AWS EC2

El backend y MySQL se ejecutan en Amazon Linux 2023. Consultar DESPLIEGUE_EC2.md del repositorio backend para preparar la instancia. El frontend se sirve mediante Nginx sin instalar Node.js en EC2.

1. Compilar en Windows y transferir (sustituir RUTA_CLAVE y DNS_EC2):

```powershell
$env:VITE_API_URL="/api/v1"
npm run build
scp -r -i "RUTA_CLAVE" ".\dist" ec2-user@DNS_EC2:/home/ec2-user/
scp -i "RUTA_CLAVE" ".\deploy\viajeseguro.conf" ec2-user@DNS_EC2:/home/ec2-user/
```

2. En EC2:

```bash
sudo dnf install -y nginx
sudo mkdir -p /var/www/viajeseguro
sudo cp -r ~/dist/. /var/www/viajeseguro/
sudo chmod -R a+rX /var/www/viajeseguro
sudo cp ~/viajeseguro.conf /etc/nginx/conf.d/viajeseguro.conf
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
curl -I http://127.0.0.1:8082/
```

Nginx sirve React en 127.0.0.1:8082, resuelve las rutas de React Router y redirige `/api/` a Spring Boot en 127.0.0.1:8080.

3. En Windows, abrir el túnel:

```powershell
ssh -i "RUTA_CLAVE" -N -o ExitOnForwardFailure=yes -L 127.0.0.1:8082:127.0.0.1:8082 ec2-user@DNS_EC2
```

Abrir http://localhost:8082 y usar las credenciales del laboratorio. No es necesario iniciar Vite, Java ni MySQL localmente. Mantener el túnel abierto; el sitio no dispone de una URL pública. El acceso depende del laboratorio activo y de la autorización SSH.

Para desarrollo local con backend remoto, usar el túnel 8081 a 8080 y configurar `$env:VITE_API_URL="http://localhost:8081/api/v1"` antes de iniciar Vite. Para volver al backend local, quitar la variable con `Remove-Item Env:VITE_API_URL -ErrorAction SilentlyContinue`.

## Alcance

El mantenimiento se basa en kilometraje ingresado manualmente y los reportes son acumulados. No se incluye GPS en tiempo real. Las contraseñas, claves PEM y tokens no se versionan ni se incluyen en las evidencias.
