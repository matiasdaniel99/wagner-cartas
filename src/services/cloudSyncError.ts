interface ParsedFirestoreError {
  error?: string;
  operationType?: string;
  path?: string | null;
  authInfo?: {
    emailVerified?: boolean | null;
  };
  diagnostic?: {
    stage?: string;
    rejectedKeys?: string[];
    userDocExists?: boolean;
    userDocUpdateOk?: boolean;
    localRuleFailures?: string[];
    existingRuleFailures?: string[];
    userRuleFailures?: string[];
  };
}

function describeFieldKey(key: string): string {
  switch (key) {
    case 'name':
      return 'nombre del perfil';
    case 'clubId':
    case 'seasonId':
      return 'club o temporada';
    case 'avatarPhotoId':
      return 'foto de perfil';
    case 'favoriteScope':
      return 'filtro de favoritas';
    case 'unlockedCardIds':
    case 'unlockedCoachIds':
      return 'cartas o DT desbloqueados';
    case 'decks':
    case 'activeDeckId':
      return 'planteles';
    case 'towerClearedSeasonIds':
      return 'La Torre';
    case 'storyCampaign':
      return 'Modo Historia';
    case 'kiosco':
      return 'Kiosco del Álbum';
    case 'tutorialCompleted':
    case 'tutorialTrophyUnlocked':
      return 'progreso del tutorial';
    case 'stats':
      return 'estadísticas';
    case 'matchHistory':
      return 'historial de partidos';
    case 'chronicles':
      return 'crónicas';
    case 'uid':
    case 'id':
      return 'identificador de cuenta o ranura';
    case 'slotNumber':
      return 'número de ranura';
    case 'createdAt':
    case 'updatedAt':
      return 'fecha del registro';
    case 'menuTourCompleted':
      return 'guía inicial';
    default:
      return 'datos del perfil';
  }
}

function describeTargetPath(path: string | null | undefined): string {
  if (!path) return 'la nube';
  if (path.startsWith('cloudVault/')) return 'tu guardado en la nube';
  if (path.endsWith('/profiles/slot-1')) return 'tu perfil 1';
  if (path.endsWith('/profiles/slot-2')) return 'tu perfil 2';
  if (path.endsWith('/profiles/slot-3')) return 'tu perfil 3';
  if (path.endsWith('/profiles')) return 'tu lista de perfiles';
  if (/^users\/[^/]+$/.test(path)) return 'tu cuenta';
  return 'la nube';
}

function describeOperation(op: string | undefined): string {
  switch (op) {
    case 'create':
      return 'crear';
    case 'update':
      return 'actualizar';
    case 'delete':
      return 'eliminar';
    case 'list':
      return 'listar';
    case 'get':
      return 'leer';
    case 'write':
      return 'guardar';
    default:
      return 'sincronizar';
  }
}

export function formatCloudSyncErrorMessage(error: unknown): string {
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const lower = rawMessage.toLowerCase();

  if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
    return 'Sin conexión a internet en este momento. Tus datos locales están a salvo.';
  }
  if (lower.includes('quota exceeded') || lower.includes('resource-exhausted')) {
    return 'Se alcanzó el límite diario gratuito de sincronización en la nube. Tus datos locales están a salvo y mañana se restablece.';
  }
  if (
    lower.includes('user-token-expired') ||
    lower.includes('invalid-user-token') ||
    lower.includes('requires-recent-login') ||
    lower.includes('unauthenticated')
  ) {
    return 'Tu sesión de Google venció. Tocá "Cerrar Sesión", recargá la página y volvé a iniciar sesión con Google.';
  }

  let parsed: ParsedFirestoreError | null = null;
  if (rawMessage.trim().startsWith('{')) {
    try {
      parsed = JSON.parse(rawMessage) as ParsedFirestoreError;
    } catch {
      parsed = null;
    }
  }

  if (parsed?.authInfo?.emailVerified === false) {
    return 'Tu cuenta de Google requiere correo verificado para guardar en la nube.';
  }

  if (
    lower.includes('permission-denied') ||
    lower.includes('missing or insufficient permissions')
  ) {
    if (parsed?.path || parsed?.operationType) {
      const action = describeOperation(parsed.operationType);
      const target = describeTargetPath(parsed.path);
      const diag = parsed.diagnostic;
      if (diag?.stage === 'recreate_delete_denied') {
        return `El servidor rechazó reemplazar ${target} en la nube${diag.userDocExists === false ? ' (tu ficha principal no estaba disponible)' : ''}. Tus datos locales están a salvo.`;
      }
      if (diag?.stage === 'recreate_create_denied') {
        return `El servidor rechazó volver a crear ${target} limpio en la nube. Tus datos locales están a salvo.`;
      }
      if (diag?.stage === 'base_timestamp_rejected') {
        if (diag.userDocExists === false) {
          return `No se encontró tu ficha principal de cuenta en la nube al ${action} ${target}. Tus datos locales están a salvo.`;
        }
        if (Array.isArray(diag.existingRuleFailures) && diag.existingRuleFailures.length > 0) {
          const labels = Array.from(
            new Set(diag.existingRuleFailures.map((f) => describeFieldKey(f.replace(/^(missing|extra):/, '')))),
          );
          return `El perfil guardado previamente en la nube tiene un dato incompatible (${labels.join(', ')}) al ${action} ${target}. Tus datos locales están a salvo.`;
        }
        if (diag.userDocUpdateOk === false) {
          return `El servidor está rechazando toda escritura en la base de datos (incluso tu cuenta principal) al ${action} ${target}. Tus datos locales están a salvo.`;
        }
        if (diag.userDocUpdateOk === true) {
          return `Tu cuenta principal permite actualizar fechas, pero el servidor rechazó actualizar la fecha de ${target}. Tus datos locales están a salvo.`;
        }
        return `El servidor rechazó incluso la actualización mínima de fecha en ${target}. Tus datos locales están a salvo.`;
      }
      if (diag?.stage === 'field_rejected' && Array.isArray(diag.rejectedKeys) && diag.rejectedKeys.length > 0) {
        const labels = Array.from(new Set(diag.rejectedKeys.map(describeFieldKey)));
        return `El servidor rechazó los permisos al ${action} ${target} (bloqueado en: ${labels.join(', ')}). Tus datos locales están a salvo.`;
      }
      return `El servidor rechazó los permisos al ${action} ${target}. Tus datos locales están a salvo.`;
    }
    return 'El servidor rechazó los permisos de guardado en la nube. Tus datos locales están a salvo.';
  }

  return 'No se pudo sincronizar con la nube en este momento. Tus datos locales están a salvo.';
}
