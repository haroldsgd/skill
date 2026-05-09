# Pakt — Base de datos

**Motor:** PostgreSQL (Supabase)  
**Migración:** `001_initial_schema.sql`  
**Cómo aplicar:** Supabase dashboard → SQL Editor → New query → pegar contenido → Run

---

## Índice

1. [Diagrama de tablas](#1-diagrama-de-tablas)
2. [Tablas](#2-tablas)
3. [Relaciones](#3-relaciones)
4. [Row Level Security](#4-row-level-security)
5. [Triggers y funciones](#5-triggers-y-funciones)
6. [Decisiones de diseño](#6-decisiones-de-diseño)
7. [Queries frecuentes](#7-queries-frecuentes)
8. [Migración SQL completa](#8-migración-sql-completa)

---

## 1. Diagrama de tablas

```
auth.users (Supabase)
     │
     ▼ (trigger: on_auth_user_created)
public.users
     │
     ├──────────────────────────────────────┐
     │                                      │
     ▼                                      ▼
group_members ◄──── groups ────► group_streaks
     │                │
     │                ▼ (trigger: on_group_created)
     │              habits
     │                │
     └────────────► habit_logs
     
users ──────────────────────────► notifications
groups ─────────────────────────► notifications
```

---

## 2. Tablas

### `users`

Perfil público del usuario. Las credenciales (email + contraseña) las maneja `auth.users` de Supabase. Esta tabla extiende ese registro con los datos que la app necesita mostrar.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK, FK → auth.users | Mismo ID que Supabase Auth |
| `name` | TEXT | NOT NULL, 2–50 chars | Nombre para mostrar en el grupo |
| `email` | TEXT | NOT NULL, UNIQUE | Email del usuario |
| `avatar_url` | TEXT | nullable | URL de la foto de perfil (Supabase Storage) |
| `push_token` | TEXT | nullable | Token del dispositivo para notificaciones push |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Fecha de registro |

**Índices:** `idx_users_email` sobre `email`

> La fila se crea automáticamente vía trigger cuando Supabase registra al usuario. No requiere INSERT manual desde el cliente.

---

### `groups`

El contenedor del compromiso compartido. Un grupo tiene hábitos, miembros y un streak.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK, DEFAULT uuid_generate_v4() | ID único del grupo |
| `name` | TEXT | NOT NULL, 2–40 chars | Nombre del grupo |
| `description` | TEXT | nullable, máx. 200 chars | Descripción opcional |
| `invite_code` | TEXT | NOT NULL, UNIQUE | Código de 8 chars para el link de invitación |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Fecha de creación |

**Índices:** `idx_groups_invite_code` sobre `invite_code`

> `invite_code` genera el deep link `pakt://join/{invite_code}`. Se genera automáticamente con `md5(random())`.

---

### `group_members`

Tabla puente entre usuarios y grupos. Define el rol de cada miembro.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | ID de la membresía |
| `group_id` | UUID | NOT NULL, FK → groups | Grupo al que pertenece |
| `user_id` | UUID | NOT NULL, FK → users | Usuario miembro |
| `role` | TEXT | NOT NULL, CHECK IN ('admin','member') | Rol en el grupo |
| `joined_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Fecha de ingreso |

**Constraints:** `uq_group_member UNIQUE (group_id, user_id)` — un usuario no puede estar dos veces en el mismo grupo.

**Índices:** `idx_group_members_group_id`, `idx_group_members_user_id`

---

### `habits`

Hábitos definidos por el admin. Son compartidos: todos los miembros deben completarlos.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | ID del hábito |
| `group_id` | UUID | NOT NULL, FK → groups | Grupo dueño del hábito |
| `created_by` | UUID | NOT NULL, FK → users | Admin que lo creó |
| `name` | TEXT | NOT NULL, 2–50 chars | Nombre del hábito |
| `icon` | TEXT | NOT NULL, DEFAULT 'star' | Ícono (nombre del ícono predefinido) |
| `color` | TEXT | NOT NULL, DEFAULT '#2F52E0' | Color hex del hábito |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE | FALSE = desactivado (historial se conserva) |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Fecha de creación |

**Índices:** `idx_habits_group_id`

> Máximo 3 hábitos activos por grupo en MVP. La validación se hace en el cliente; se puede agregar un check en la DB para V2.

---

### `habit_logs`

**La tabla más importante del sistema.** Registra el cumplimiento diario de cada miembro por cada hábito.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | ID del registro |
| `habit_id` | UUID | NOT NULL, FK → habits | Hábito registrado |
| `user_id` | UUID | NOT NULL, FK → users | Usuario que registra |
| `log_date` | DATE | NOT NULL | Fecha del registro (hora local del usuario) |
| `status` | TEXT | NOT NULL, CHECK IN ('completed','missed') | Estado del cumplimiento |
| `completed_at` | TIMESTAMPTZ | nullable | Timestamp exacto del check-in. NULL si `missed` |

**Constraint clave:** `uq_habit_log_daily UNIQUE (habit_id, user_id, log_date)`

> Este constraint es la regla más importante de la DB. Es imposible que existan dos registros para el mismo hábito, usuario y día. Un doble tap falla silenciosamente a nivel de base de datos.

**Índices:** `idx_habit_logs_habit_id`, `idx_habit_logs_user_id`, `idx_habit_logs_log_date`

**Valores de `status`:**
- `completed` — el usuario hizo tap y completó el hábito
- `missed` — el día terminó sin registro (lo inserta el job nocturno de las 23:59)

---

### `group_streaks`

Estado actual del streak grupal. **No es un historial:** es una sola fila por grupo que se actualiza en cada cambio.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | ID del registro |
| `group_id` | UUID | NOT NULL, UNIQUE, FK → groups | Grupo dueño del streak |
| `current_streak` | INT | NOT NULL, DEFAULT 0, ≥ 0 | Días consecutivos actuales |
| `longest_streak` | INT | NOT NULL, DEFAULT 0, ≥ 0 | Mejor racha histórica del grupo |
| `last_success_date` | DATE | nullable | Último día en que todos completaron |
| `streak_broken_date` | DATE | nullable | Fecha en que se rompió el último streak |
| `broken_by_user_id` | UUID | nullable, FK → users | Quién rompió el streak (se muestra en UI) |
| `updated_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Última actualización |

> La fila se crea automáticamente vía trigger cuando se crea el grupo. Los clientes **nunca escriben** en esta tabla directamente. Solo Edge Functions con service role.

---

### `notifications`

Registro de notificaciones enviadas o pendientes de envío.

| Columna | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | ID de la notificación |
| `group_id` | UUID | nullable, FK → groups | Grupo relacionado (puede ser null para notifs personales) |
| `user_id` | UUID | NOT NULL, FK → users | Destinatario |
| `type` | TEXT | NOT NULL, CHECK IN tipos | Tipo de notificación |
| `message` | TEXT | NOT NULL | Texto de la notificación |
| `is_read` | BOOLEAN | NOT NULL, DEFAULT FALSE | Si fue leída en la app |
| `scheduled_at` | TIMESTAMPTZ | NOT NULL | Cuándo debe enviarse |
| `sent_at` | TIMESTAMPTZ | nullable | Cuándo fue enviada. NULL = pendiente |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() | Fecha de creación |

**Tipos de notificación:**
- `daily_reminder` — recordatorio a las 9 PM para miembros sin check-in
- `streak_broken` — alerta cuando el streak del grupo se rompe
- `group_completed` — cuando el último miembro completa sus hábitos del día
- `member_joined` — cuando alguien nuevo se une al grupo

**Índices:** `idx_notifications_user_id`, `idx_notifications_sent_at WHERE sent_at IS NULL` (parcial, solo filas pendientes)

---

## 3. Relaciones

```
users           (1) ──── (N) group_members
groups          (1) ──── (N) group_members
groups          (1) ──── (N) habits
users           (1) ──── (N) habits           (created_by)
habits          (1) ──── (N) habit_logs
users           (1) ──── (N) habit_logs
groups          (1) ──── (1) group_streaks
users           (1) ──── (N) notifications
groups          (1) ──── (N) notifications
```

Todos los `ON DELETE CASCADE`: si se borra un grupo, se borran sus miembros, hábitos, logs, streak y notificaciones.

---

## 4. Row Level Security

RLS habilitado en todas las tablas. Los usuarios solo acceden a datos de sus propios grupos.

### Resumen de políticas

| Tabla | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `users` | Todos los autenticados | Solo tu propio registro | Solo tu propio registro | — |
| `groups` | Solo grupos donde eres miembro | Cualquier autenticado | Solo admins del grupo | — |
| `group_members` | Solo miembros de tus grupos | Solo tu propia membresía | Solo admins del grupo | — |
| `habits` | Solo hábitos de tus grupos | Solo admins del grupo | Solo admins del grupo | — |
| `habit_logs` | Todos los logs de tus grupos | Solo tus propios logs | — | Solo tus logs del día actual |
| `group_streaks` | Solo streaks de tus grupos | ❌ Solo service role | ❌ Solo service role | — |
| `notifications` | Solo tus notificaciones | — | Solo las tuyas (marcar leída) | — |

> `group_streaks` no tiene política de INSERT/UPDATE para `authenticated`. Solo las Edge Functions con `service_role` pueden escribir en ella.

---

## 5. Triggers y funciones

### `handle_new_user` → trigger `on_auth_user_created`

**Cuándo:** `AFTER INSERT ON auth.users`  
**Qué hace:** Crea automáticamente la fila en `public.users` cuando Supabase registra un nuevo usuario.

```sql
INSERT INTO public.users (id, name, email)
VALUES (
  NEW.id,
  COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
  NEW.email
);
```

> Desde el cliente solo se necesita llamar a `supabase.auth.signUp()`. La fila en `public.users` se crea sola.

---

### `handle_new_group` → trigger `on_group_created`

**Cuándo:** `AFTER INSERT ON public.groups`  
**Qué hace:** Crea automáticamente la fila en `group_streaks` con `current_streak = 0` cuando se crea un grupo.

> No es necesario hacer INSERT manual en `group_streaks` al crear un grupo.

---

## 6. Decisiones de diseño

### Por qué `habit_logs` en vez de una tabla de cumplimientos separada por tipo

Un solo `status` en `habit_logs` (`completed` | `missed`) es suficiente para el MVP. No necesitamos separar el concepto de "tipo de hábito" en otra tabla porque todos los hábitos son diarios. Si en V2 se agregan frecuencias semanales, se agrega una columna `frequency` en `habits` y se ajusta la lógica del job nocturno.

### Por qué el streak no se calcula en el cliente

El cálculo del streak vive en una Edge Function (server-side) por dos razones:
1. Si múltiples usuarios hacen check-in al mismo tiempo, el cliente no tiene visibilidad del estado completo del grupo
2. El marcado de `missed` a las 23:59 solo puede hacerlo el servidor

Los clientes **leen** el streak de `group_streaks` pero nunca lo calculan.

### Por qué no hay Realtime en el MVP

El estado del grupo se obtiene con una query al abrir la pantalla o hacer pull-to-refresh. Esto es suficiente para el caso de uso inicial (2–3 personas). WebSockets agregan complejidad operacional que no está justificada hasta que el grupo necesite ver cambios en tiempo real.

### Por qué `log_date` es `DATE` y no `TIMESTAMPTZ`

`log_date` guarda **la fecha local del usuario**, no el timestamp UTC. Dos usuarios en zonas horarias diferentes que hacen check-in a las 11 PM cada uno deben tener `log_date` igual a su fecha local. Si usáramos `TIMESTAMPTZ` y lo convirtiéramos en el servidor, el usuario en Colombia haciendo check-in a las 11 PM (UTC-5) quedaría registrado como el día siguiente en UTC.

---

## 7. Queries frecuentes

### Pantalla principal: estado del grupo hoy

```sql
SELECT
  u.id,
  u.name,
  u.avatar_url,
  h.id AS habit_id,
  h.name AS habit_name,
  h.icon,
  h.color,
  hl.status,
  hl.completed_at
FROM group_members gm
JOIN users u ON u.id = gm.user_id
CROSS JOIN habits h
LEFT JOIN habit_logs hl
  ON hl.habit_id = h.id
  AND hl.user_id = gm.user_id
  AND hl.log_date = CURRENT_DATE
WHERE gm.group_id = '{group_id}'
  AND h.group_id = '{group_id}'
  AND h.is_active = TRUE
ORDER BY u.name, h.created_at;
```

### Hacer check-in (insert con protección de duplicados)

```sql
INSERT INTO habit_logs (habit_id, user_id, log_date, status, completed_at)
VALUES ('{habit_id}', '{user_id}', CURRENT_DATE, 'completed', NOW())
ON CONFLICT (habit_id, user_id, log_date) DO NOTHING;
```

### Historial personal de los últimos 30 días

```sql
SELECT
  hl.log_date,
  h.name AS habit_name,
  h.icon,
  hl.status
FROM habit_logs hl
JOIN habits h ON h.id = hl.habit_id
WHERE hl.user_id = '{user_id}'
  AND h.group_id = '{group_id}'
  AND hl.log_date >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY hl.log_date DESC, h.created_at;
```

### Streak del grupo

```sql
SELECT
  current_streak,
  longest_streak,
  last_success_date,
  streak_broken_date,
  broken_by_user_id
FROM group_streaks
WHERE group_id = '{group_id}';
```

### Verificar si todos completaron hoy (para calcular streak)

```sql
SELECT
  COUNT(DISTINCT gm.user_id) AS total_members,
  COUNT(DISTINCT CASE WHEN hl.status = 'completed' THEN gm.user_id END) AS completed_members,
  COUNT(DISTINCT h.id) AS total_habits,
  COUNT(CASE WHEN hl.status = 'completed' THEN 1 END) AS completed_logs,
  COUNT(CASE WHEN hl.status = 'completed' THEN 1 END) =
    COUNT(DISTINCT gm.user_id) * COUNT(DISTINCT h.id) AS all_completed
FROM group_members gm
CROSS JOIN habits h
LEFT JOIN habit_logs hl
  ON hl.habit_id = h.id
  AND hl.user_id = gm.user_id
  AND hl.log_date = CURRENT_DATE
WHERE gm.group_id = '{group_id}'
  AND h.group_id = '{group_id}'
  AND h.is_active = TRUE;
```

---

## 8. Migración SQL completa

```sql
-- ============================================================
-- PAKT — Migración inicial
-- Archivo: 001_initial_schema.sql
-- Correr en: Supabase > SQL Editor > New query
-- ============================================================


-- ── EXTENSIONES ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ── TABLA: users ────────────────────────────────────────────
CREATE TABLE public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 50),
  email       TEXT NOT NULL UNIQUE,
  avatar_url  TEXT,
  push_token  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON public.users(email);


-- ── TABLA: groups ────────────────────────────────────────────
CREATE TABLE public.groups (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 40),
  description   TEXT CHECK (char_length(description) <= 200),
  invite_code   TEXT NOT NULL UNIQUE DEFAULT substring(md5(random()::text) FROM 1 FOR 8),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_groups_invite_code ON public.groups(invite_code);


-- ── TABLA: group_members ────────────────────────────────────
CREATE TABLE public.group_members (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id    UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_group_member UNIQUE (group_id, user_id)
);

CREATE INDEX idx_group_members_group_id ON public.group_members(group_id);
CREATE INDEX idx_group_members_user_id  ON public.group_members(user_id);


-- ── TABLA: habits ───────────────────────────────────────────
CREATE TABLE public.habits (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id    UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  created_by  UUID NOT NULL REFERENCES public.users(id),
  name        TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 50),
  icon        TEXT NOT NULL DEFAULT 'star',
  color       TEXT NOT NULL DEFAULT '#2F52E0',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_habits_group_id ON public.habits(group_id);


-- ── TABLA: habit_logs ───────────────────────────────────────
CREATE TABLE public.habit_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id      UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  log_date      DATE NOT NULL,
  status        TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'missed')),
  completed_at  TIMESTAMPTZ,
  CONSTRAINT uq_habit_log_daily UNIQUE (habit_id, user_id, log_date)
);

CREATE INDEX idx_habit_logs_habit_id  ON public.habit_logs(habit_id);
CREATE INDEX idx_habit_logs_user_id   ON public.habit_logs(user_id);
CREATE INDEX idx_habit_logs_log_date  ON public.habit_logs(log_date);


-- ── TABLA: group_streaks ────────────────────────────────────
CREATE TABLE public.group_streaks (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id            UUID NOT NULL UNIQUE REFERENCES public.groups(id) ON DELETE CASCADE,
  current_streak      INT NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak      INT NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_success_date   DATE,
  streak_broken_date  DATE,
  broken_by_user_id   UUID REFERENCES public.users(id),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ── TABLA: notifications ────────────────────────────────────
CREATE TABLE public.notifications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id      UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type          TEXT NOT NULL CHECK (type IN (
                  'daily_reminder',
                  'streak_broken',
                  'group_completed',
                  'member_joined'
                )),
  message       TEXT NOT NULL,
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  scheduled_at  TIMESTAMPTZ NOT NULL,
  sent_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_sent_at ON public.notifications(sent_at) WHERE sent_at IS NULL;


-- ── ROW LEVEL SECURITY ──────────────────────────────────────
ALTER TABLE public.users           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_streaks   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications   ENABLE ROW LEVEL SECURITY;

-- users
CREATE POLICY "Perfiles visibles para todos los autenticados"
  ON public.users FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Solo editas tu propio perfil"
  ON public.users FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Solo insertas tu propio perfil"
  ON public.users FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- groups
CREATE POLICY "Ves grupos donde eres miembro"
  ON public.groups FOR SELECT TO authenticated
  USING (id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid()));
CREATE POLICY "Cualquier autenticado puede crear un grupo"
  ON public.groups FOR INSERT TO authenticated WITH CHECK (TRUE);
CREATE POLICY "Solo admins pueden editar el grupo"
  ON public.groups FOR UPDATE TO authenticated
  USING (id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid() AND role = 'admin'));

-- group_members
CREATE POLICY "Ves miembros de tus grupos"
  ON public.group_members FOR SELECT TO authenticated
  USING (group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid()));
CREATE POLICY "Puedes unirte a grupos"
  ON public.group_members FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Solo admins pueden cambiar roles"
  ON public.group_members FOR UPDATE TO authenticated
  USING (group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid() AND role = 'admin'));

-- habits
CREATE POLICY "Ves hábitos de tus grupos"
  ON public.habits FOR SELECT TO authenticated
  USING (group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid()));
CREATE POLICY "Solo admins crean hábitos"
  ON public.habits FOR INSERT TO authenticated
  WITH CHECK (group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid() AND role = 'admin'));
CREATE POLICY "Solo admins modifican hábitos"
  ON public.habits FOR UPDATE TO authenticated
  USING (group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid() AND role = 'admin'));

-- habit_logs
CREATE POLICY "Ves logs de hábitos de tus grupos"
  ON public.habit_logs FOR SELECT TO authenticated
  USING (habit_id IN (
    SELECT h.id FROM public.habits h
    JOIN public.group_members gm ON gm.group_id = h.group_id
    WHERE gm.user_id = auth.uid()
  ));
CREATE POLICY "Solo insertas tus propios logs"
  ON public.habit_logs FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Solo eliminas tus propios logs del día actual"
  ON public.habit_logs FOR DELETE TO authenticated
  USING (user_id = auth.uid() AND log_date = CURRENT_DATE);

-- group_streaks
CREATE POLICY "Ves streaks de tus grupos"
  ON public.group_streaks FOR SELECT TO authenticated
  USING (group_id IN (SELECT group_id FROM public.group_members WHERE user_id = auth.uid()));

-- notifications
CREATE POLICY "Solo ves tus propias notificaciones"
  ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Solo marcas como leídas las tuyas"
  ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid());


-- ── FUNCIÓN: crear perfil al registrarse ────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ── FUNCIÓN: crear streak al crear un grupo ─────────────────
CREATE OR REPLACE FUNCTION public.handle_new_group()
RETURNS TRIGGER LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.group_streaks (group_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_group_created
  AFTER INSERT ON public.groups
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_group();
```