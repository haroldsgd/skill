export function getSupabaseErrorMessage(error: unknown): string {
  if (typeof error !== 'object' || error === null) return 'Error desconocido'

  const e = error as { code?: string; message?: string }

  const messages: Record<string, string> = {
    invalid_credentials: 'Email o contraseña incorrectos.',
    user_already_exists: 'Ya existe una cuenta con este email.',
    email_not_confirmed: 'Confirma tu email antes de iniciar sesión.',
    '23505': 'Ya existe un registro con estos datos.',
    '42501': 'No tienes permisos para realizar esta acción.',
    PGRST116: 'No se encontraron resultados.',
  }

  return messages[e.code ?? ''] ?? e.message ?? 'Ocurrió un error. Intenta de nuevo.'
}
