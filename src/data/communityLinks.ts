export interface CommunityChannelsConfig {
  brandName: string;
  email: string;
  mailtoHref: string;
  instagramHandle: string;
  instagramUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  mercadoPagoAlias: string;
  mercadoPagoHolder: string;
  creatorSoloNote: string;
  legalDisclaimer: string;
  localStorageNotice: string;
}

export const WAGNER_COMMUNITY: CommunityChannelsConfig = {
  brandName: 'Wagner Cartas',
  email: 'wagnercartas@gmail.com',
  mailtoHref:
    'mailto:wagnercartas@gmail.com?subject=Wagner%20Cartas%20-%20Contacto%20y%20Sugerencias',
  instagramHandle: '@wagnercartas',
  instagramUrl: 'https://www.instagram.com/wagnercartas/',
  tiktokHandle: '@wagnercartas',
  tiktokUrl: 'https://www.tiktok.com/@wagnercartas',
  mercadoPagoAlias: 'wagnercartas',
  mercadoPagoHolder: 'Matías Daniel Sigalovsky',
  creatorSoloNote:
    'Estoy armando Wagner Cartas completamente solo y a pulmón. Siempre estoy abierto a recibir consejos, ideas, correcciones o una mano de quien quiera aportar.',
  legalDisclaimer:
    'Proyecto independiente de homenaje histórico hecho sin fines de lucro ni afiliación oficial con AFA o los clubes mencionados. Si sos fotógrafo, autor o representás a un club y querés pedir el cambio o retiro de alguna imagen, escribinos a wagnercartas@gmail.com y lo resolvemos rápido.',
  localStorageNotice:
    'Aviso sobre tu progreso: tu álbum, mazos y trofeos se guardan únicamente en este navegador/dispositivo. Si vas a cambiar de celular o borrar datos del navegador, usá "Exportar Respaldo (.json)" en Opciones para no perder nada.',
};

export type FeedbackCategory =
  | 'idea_ayuda'
  | 'dato_imagen'
  | 'error_tecnico';

export type FeedbackDevice = 'Celular' | 'PC / Notebook';

export interface FeedbackReportInput {
  category: FeedbackCategory;
  device: FeedbackDevice;
  message: string;
}

const CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  idea_ayuda: 'Idea, consejo o ganas de ayudar',
  dato_imagen: 'Dato histórico o imagen de jugador',
  error_tecnico: 'Error técnico en el juego',
};

export function formatFeedbackReportText(input: FeedbackReportInput): {
  subject: string;
  body: string;
} {
  const categoryLabel = CATEGORY_LABELS[input.category];
  const cleanMsg = input.message.trim();
  const subject = `Wagner Cartas · ${categoryLabel}`;
  const body = [
    `Motivo: ${categoryLabel}`,
    `Dispositivo: ${input.device}`,
    '',
    'Mensaje:',
    cleanMsg,
  ].join('\n');

  return { subject, body };
}

export function buildFeedbackMailtoHref(input: FeedbackReportInput): string {
  const { subject, body } = formatFeedbackReportText(input);
  return `mailto:${WAGNER_COMMUNITY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export interface ClipboardAdapter {
  writeText?: (text: string) => Promise<void>;
  execCommandFallback?: (text: string) => boolean;
}

export async function copyTextSafely(
  text: string,
  adapter?: ClipboardAdapter,
): Promise<boolean> {
  try {
    if (adapter?.writeText) {
      await adapter.writeText(text);
      return true;
    }
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand fallback
  }

  if (adapter?.execCommandFallback) {
    return adapter.execCommandFallback(text);
  }

  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '0';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }

  return false;
}
