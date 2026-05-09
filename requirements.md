# Pakt — Requerimientos del producto

**Versión:** MVP 1.0  
**Estado:** En desarrollo  
**Plataforma:** iOS + Android (React Native / Expo)

---

## Índice

1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [Roles del sistema](#2-roles-del-sistema)
3. [Historias de usuario](#3-historias-de-usuario)
4. [Requerimientos funcionales](#4-requerimientos-funcionales)
5. [Requerimientos no funcionales](#5-requerimientos-no-funcionales)
6. [Stack tecnológico](#6-stack-tecnológico)
7. [Pantallas del MVP](#7-pantallas-del-mvp)
8. [Criterios de éxito](#8-criterios-de-éxito)
9. [Fuera del MVP (V2)](#9-fuera-del-mvp-v2)

---

## 1. Resumen ejecutivo

Pakt es una aplicación móvil de seguimiento de hábitos grupales que crea accountability real entre amigos mediante presencia social y consecuencias colectivas.

A diferencia de los trackers individuales que dependen exclusivamente de la motivación intrínseca, Pakt introduce un **streak grupal**: si cualquier miembro del grupo falla, el streak se rompe para todos.

> **Problema central:** Las personas no cumplen sus hábitos porque hacerlo o no hacerlo no le importa a nadie más. El costo de fallar es cero. Pakt sube ese costo mediante compromiso social compartido.

### Decisiones de alcance para el MVP

| Tema | Decisión |
|---|---|
| Actualización de estado | Query al abrir la pantalla (sin WebSockets) |
| Autenticación | Email + contraseña únicamente |
| Frecuencia de hábitos | Solo diario |
| Tamaño de grupo | 2–10 miembros |
| Hábitos por grupo | Máximo 3 activos simultáneos |
| Notificaciones | Recordatorio básico a las 9 PM (V2) |
| Soporte offline | No en MVP |

---

## 2. Roles del sistema

### 2.1 Admin del grupo

- Crea y configura el grupo
- Define y gestiona los hábitos del grupo (máx. 3 en MVP)
- Invita miembros vía link
- Puede desactivar hábitos sin borrar el historial
- Puede haber más de un admin por grupo

### 2.2 Miembro del grupo

- Recibe invitación y se une al grupo mediante link
- Hace check-in diario de los hábitos compartidos
- Ve el progreso de todos los miembros al abrir la pantalla
- Recibe notificaciones del estado del grupo

---

## 3. Historias de usuario

### 3.1 Autenticación y perfil

| ID | Como... | Quiero... | Para... | Prioridad |
|---|---|---|---|---|
| US-01 | usuario nuevo | registrarme con nombre, email y contraseña | crear mi cuenta y acceder a la app | Alta |
| US-02 | usuario registrado | iniciar sesión con email y contraseña | acceder a mis grupos y hábitos | Alta |
| US-03 | usuario | que mi sesión se mantenga activa entre aperturas | no tener que hacer login cada vez que abro la app | Alta |
| US-04 | usuario | cerrar sesión de forma explícita | proteger mi cuenta en dispositivos compartidos | Alta |
| US-05 | usuario | agregar una foto de perfil | que mis amigos me reconozcan en el grupo | Media |

### 3.2 Gestión de grupos

| ID | Como... | Quiero... | Para... | Prioridad |
|---|---|---|---|---|
| US-06 | admin | crear un grupo con nombre y descripción | invitar a mis amigos y empezar a trackear | Alta |
| US-07 | admin | generar un link de invitación | que mis amigos se unan sin fricción | Alta |
| US-08 | miembro | unirme a un grupo mediante link | comenzar a participar en el seguimiento grupal | Alta |
| US-09 | admin | ver la lista de miembros del grupo | saber quiénes están participando activamente | Alta |
| US-10 | admin | asignar rol de admin a otro miembro | que otro integrante también pueda gestionar los hábitos | Media |

### 3.3 Hábitos

| ID | Como... | Quiero... | Para... | Prioridad |
|---|---|---|---|---|
| US-11 | admin | crear un hábito con nombre, ícono y color | que el grupo sepa exactamente qué completar cada día | Alta |
| US-12 | admin | desactivar un hábito sin borrarlo | conservar el historial pero dejar de requerirlo | Media |
| US-13 | miembro | ver todos los hábitos activos del grupo | saber qué debo completar hoy | Alta |

### 3.4 Check-in diario

| ID | Como... | Quiero... | Para... | Prioridad |
|---|---|---|---|---|
| US-14 | miembro | hacer check-in de un hábito con un tap | registrar el cumplimiento sin fricción | Alta |
| US-15 | miembro | ver al abrir la app quién del grupo ya completó sus hábitos hoy | sentir presión positiva para completar los míos | Alta |
| US-16 | miembro | ver el historial de mis check-ins de los últimos 30 días | entender mi patrón de cumplimiento | Media |
| US-17 | miembro | deshacer un check-in accidental antes de que termine el día | corregir errores de registro rápidamente | Media |

### 3.5 Streak grupal

| ID | Como... | Quiero... | Para... | Prioridad |
|---|---|---|---|---|
| US-18 | miembro | ver el streak actual del grupo en la pantalla principal | sentir el peso del compromiso colectivo | Alta |
| US-19 | miembro | ver el streak más largo que hemos tenido | tener una meta histórica que superar | Media |
| US-20 | miembro | recibir una notificación cuando el streak se rompe | saber cuándo reiniciar el compromiso | Alta |
| US-21 | miembro | ver quién rompió el streak y en qué fecha | generar responsabilidad individual dentro del grupo | Media |

### 3.6 Notificaciones

| ID | Como... | Quiero... | Para... | Prioridad |
|---|---|---|---|---|
| US-22 | miembro | recibir un recordatorio a las 9 PM si no completé mis hábitos | no olvidar el check-in antes de que cierre el día | Alta |
| US-23 | miembro | recibir una notificación cuando alguien completa todos sus hábitos | sentir motivación para completar los míos | Media |
| US-24 | miembro | recibir una notificación cuando alguien nuevo se une al grupo | estar al tanto de quién se está uniendo | Baja |

---

## 4. Requerimientos funcionales

### 4.1 Módulo de autenticación

| ID | Requerimiento | Descripción | Prioridad |
|---|---|---|---|
| RF-01 | Registro con email | El sistema permite crear cuenta con nombre, email y contraseña (mín. 8 caracteres). Valida formato de email. El trigger `handle_new_user` crea automáticamente el perfil en `public.users`. | Alta |
| RF-02 | Inicio de sesión | Autentica al usuario con email y contraseña. Maneja errores de credenciales inválidas. | Alta |
| RF-03 | Sesión persistente | La sesión se mantiene activa entre aperturas usando los tokens JWT de Supabase con refresh automático. El usuario no reautentica a menos que cierre sesión explícitamente. | Alta |
| RF-04 | Cierre de sesión | El usuario puede cerrar sesión desde configuración. Limpia tokens locales y redirige al login. | Alta |
| RF-05 | Registro de push token | Al autenticarse, el dispositivo guarda su push token en `users.push_token`. Se actualiza si cambia. | Alta |

### 4.2 Módulo de grupos

| ID | Requerimiento | Descripción | Prioridad |
|---|---|---|---|
| RF-06 | Creación de grupo | Un usuario autenticado puede crear un grupo con nombre (máx. 40 caracteres) y descripción opcional. Al crear, se convierte en admin y se genera un `invite_code` único de 8 caracteres automáticamente. | Alta |
| RF-07 | Invitación por link | El `invite_code` genera un deep link `pakt://join/{code}`. Si el receptor no tiene cuenta, va al registro primero y luego al grupo. | Alta |
| RF-08 | Unión al grupo | Al usar el link, el usuario se agrega a `group_members` con rol `member`. El sistema verifica que el grupo exista, que el usuario no sea ya miembro y que no supere 10 integrantes. | Alta |
| RF-09 | Asignación de roles | Un admin puede promover cualquier miembro a admin. No puede haber un grupo sin al menos un admin. | Media |

### 4.3 Módulo de hábitos

| ID | Requerimiento | Descripción | Prioridad |
|---|---|---|---|
| RF-10 | Creación de hábito | Un admin puede crear hasta 3 hábitos activos por grupo. Campos requeridos: nombre (máx. 50 caracteres), ícono (selector de opciones predefinidas) y color (paleta predefinida). | Alta |
| RF-11 | Desactivación de hábito | Un admin puede desactivar un hábito (`is_active = false`). Desaparece del check-in diario pero su historial en `habit_logs` se conserva íntegro. | Media |
| RF-12 | Frecuencia | En el MVP todos los hábitos son de frecuencia diaria. No se implementan frecuencias semanales hasta V2. | Alta |

### 4.4 Módulo de check-in

| ID | Requerimiento | Descripción | Prioridad |
|---|---|---|---|
| RF-13 | Registro de cumplimiento | Un miembro puede marcar un hábito como completado en cualquier momento del día (00:00–23:59 hora local). Crea un registro en `habit_logs` con `status = 'completed'` y `completed_at` con timestamp exacto. | Alta |
| RF-14 | Unicidad diaria | Solo puede existir un `habit_log` por `(habit_id, user_id, log_date)`. Enforzado por constraint `UNIQUE` en la base de datos. Un doble tap falla silenciosamente. | Alta |
| RF-15 | Deshacer check-in | El usuario puede eliminar un check-in del día actual antes de las 23:00 hora local. Al deshacerlo se recalcula el streak. | Media |
| RF-16 | Marcado automático de missed | Un job programado a las 23:59 revisa todos los logs del día. Si un miembro activo no tiene log para un hábito activo, inserta un registro con `status = 'missed'`. Este trigger actualiza el streak. | Alta |
| RF-17 | Vista de estado del grupo | Al abrir la pantalla principal se hace una query que devuelve el estado de todos los miembros para el día actual. No hay WebSocket: la actualización ocurre al recargar la pantalla o hacer pull-to-refresh. | Alta |

### 4.5 Módulo de streak

| ID | Requerimiento | Descripción | Prioridad |
|---|---|---|---|
| RF-18 | Cálculo del streak | El streak grupal se incrementa en 1 cuando **todos** los miembros activos completan **todos** los hábitos activos del día. Lo calcula el job de las 23:59. Si alguno tiene `missed`, el streak se rompe. | Alta |
| RF-19 | Rotura de streak | Cuando el streak se rompe, el sistema registra `streak_broken_date`, guarda `broken_by_user_id`, compara `current_streak` vs `longest_streak`, actualiza `longest_streak` si corresponde y resetea `current_streak` a 0. | Alta |
| RF-20 | Visualización | La pantalla principal muestra: número de días del streak actual (elemento principal de la UI), streak más largo del grupo, y última fecha de rotura con el nombre del miembro responsable. | Alta |

### 4.6 Módulo de notificaciones

| ID | Requerimiento | Descripción | Prioridad |
|---|---|---|---|
| RF-21 | Recordatorio diario | A las 21:00 hora local, si un miembro no completó todos sus hábitos del día, recibe una notificación: *"[Nombre del grupo] — Faltan 3 horas. ¡No rompas el streak!"* | Alta |
| RF-22 | Notificación de rotura | Cuando el streak se rompe, todos los miembros reciben una notificación indicando qué miembro falló y cuál era el streak roto. | Alta |
| RF-23 | Notificación de grupo completo | Cuando el último miembro pendiente completa sus hábitos del día, todos los demás reciben: *"[Nombre] completó! El grupo lo logró hoy 🔥"* | Media |
| RF-24 | Encolado y entrega | Las notificaciones programadas se guardan en la tabla `notifications` con `scheduled_at`. Una Edge Function de Supabase las procesa y actualiza `sent_at` tras el envío exitoso. | Alta |

---

## 5. Requerimientos no funcionales

| ID | Requerimiento | Descripción | Prioridad |
|---|---|---|---|
| RNF-01 | Rendimiento | La pantalla principal carga el estado del grupo en menos de 2 segundos en 4G. | Alta |
| RNF-02 | Disponibilidad | Backend con disponibilidad mínima del 99.5% mensual. El job de 23:59 debe tener retry automático (es crítico para el streak). | Alta |
| RNF-03 | Seguridad | Toda comunicación por HTTPS/TLS. Contraseñas manejadas por Supabase Auth (bcrypt). Row Level Security en todas las tablas garantiza aislamiento por usuario. | Alta |
| RNF-04 | Escalabilidad | Soportar hasta 1.000 usuarios concurrentes sin cambios de infraestructura. Supabase Pro lo maneja sin configuración adicional. | Media |
| RNF-05 | Usabilidad | Flujo de check-in (abrir app → marcar hábito) en máximo 3 taps. Onboarding completo (registro → grupo → primer hábito) en menos de 2 minutos. | Alta |
| RNF-06 | Compatibilidad | iOS 16+ y Android 10+ (API 29+). Pantallas de 4.7" a 6.7". | Alta |
| RNF-07 | Zona horaria | Todos los límites de día (00:00 y 23:59) se calculan en la **zona horaria local del dispositivo**. `log_date` se almacena en hora local. | Alta |
| RNF-08 | Offline parcial | La app muestra el último estado conocido cuando no hay conexión. El check-in no se encola offline en MVP: si no hay red, no se registra. | Media |

---

## 6. Stack tecnológico

| Capa | Tecnología | Justificación |
|---|---|---|
| Mobile | React Native (Expo SDK 51) | Un solo codebase iOS + Android. Expo maneja builds, OTA updates y push notifications sin configuración nativa. |
| Navegación | Expo Router v3 | File-based routing. Soporte nativo para deep links (`pakt://join/{code}`). Tipado automático con TypeScript. |
| Estado global | Zustand | Estado ligero para sesión y perfil. Sin overhead de Redux. |
| Server state | React Query (TanStack Query) | Caching, refetch automático y manejo de loading/error states para todas las queries a Supabase. |
| Backend | Supabase | Auth, PostgreSQL, Storage y Edge Functions en una sola plataforma. RLS para control de acceso. |
| Notificaciones | Expo Notifications + Supabase Edge Functions | Expo maneja el token y el envío. Edge Function (Deno) ejecuta el job de las 21:00 vía pg_cron. |
| Tipado | TypeScript + Supabase CLI | La CLI genera tipos TypeScript automáticamente desde el schema. DB y app siempre sincronizados. |
| Estilos | NativeWind v4 | Tailwind CSS para React Native. Dark mode automático. |
| Builds | EAS Build (Expo) | Compila `.ipa` y `.apk` en la nube. EAS Submit automatiza la subida a App Store y Google Play. |

---

## 7. Pantallas del MVP

Flujo de navegación mínimo para que el producto sea funcional:

```
Onboarding
  ├── Splash
  ├── Registro (nombre + email + contraseña)
  └── Login (email + contraseña)

App (post-login)
  ├── Home — streak grupal + estado de cada miembro hoy + check-in
  ├── Hábitos — lista de hábitos activos (admin ve botón de agregar)
  ├── Miembros — lista con progreso de la semana
  ├── Perfil — nombre, foto, estadísticas personales
  └── Configuración — notificaciones, cerrar sesión, salir del grupo
```

---

## 8. Criterios de éxito

Validar después de 30 días de uso real con el grupo inicial:

- **Métrica principal:** el grupo completa sus hábitos más del 70% de los días. Si este número supera el historial individual previo, el mechanic de presencia social está funcionando.
- Retención D7 ≥ 80% (todos los usuarios siguen activos a los 7 días)
- Tiempo de check-in ≤ 15 segundos desde que se abre la app
- Cero crashes en el flujo de check-in y streak
- Notificaciones de recordatorio recibidas en ≤ 2 minutos del horario programado

---

## 9. Fuera del MVP (V2)

Funcionalidades identificadas pero deliberadamente excluidas del MVP:

- Rankings semanales individuales con puntos
- Hábitos con foto como evidencia de cumplimiento
- Múltiples grupos simultáneos por usuario
- Frecuencias semanales o personalizadas
- Chat o comentarios dentro del grupo
- Soporte offline con cola de sincronización
- Hábitos personales (no compartidos)
- Realtime WebSocket para actualización instantánea sin reload
- Configuración de horario de recordatorio por usuario