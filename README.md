# Estudio
## Supabase
1. Crea un proyecto en supabase.com.
2. SQL Editor: pega `supabase/schema.sql` y pulsa Run (una sola vez).
3. Authentication > Users > Add user (email y contraseña, confirmado).
4. Project Settings > API: copia URL y anon key y pégalas en Ajustes de la app, en cada dispositivo.

## Prueba (5 minutos)
1. `npm install && npm run dev` y abre la dirección local. En el móvil (misma wifi) abre la dirección "Network".
2. F12 > Consola: sin errores. En Progreso hay dos columnas juntas por día.
3. Conecta los dos dispositivos, cambia una meta en uno y comprueba el otro.
4. Activa el modo avión, haz un cambio, desactívalo y comprueba "Sincronizado".

## Instalar
Publica en un hosting con HTTPS (Vercel o Netlify; build `npm run build`, carpeta `dist`).
iPhone: Safari > Compartir > Añadir a pantalla de inicio. PC: Chrome/Edge > Instalar aplicación.
La instalación y el modo sin conexión solo funcionan con la versión publicada.
