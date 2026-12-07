import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  HardDrive,
  HeartHandshake,
  Instagram,
  Mail,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  Wallet,
  X,
} from 'lucide-react';
import {
  buildFeedbackMailtoHref,
  copyTextSafely,
  FeedbackCategory,
  FeedbackDevice,
  formatFeedbackReportText,
  WAGNER_COMMUNITY,
} from '../data/communityLinks';
import { getWagnerTheme } from '../utils/clubTheme';

const TikTokIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.28 8.28 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.28Z" />
  </svg>
);

interface CommunityChannelsGridProps {
  compact?: boolean;
}

export const CommunityChannelsGrid: React.FC<CommunityChannelsGridProps> = ({
  compact = false,
}) => {
  const [mpCopied, setMpCopied] = useState(false);
  const [mailCopied, setMailCopied] = useState(false);

  useEffect(() => {
    if (!mpCopied) return;
    const t = window.setTimeout(() => setMpCopied(false), 2800);
    return () => window.clearTimeout(t);
  }, [mpCopied]);

  useEffect(() => {
    if (!mailCopied) return;
    const t = window.setTimeout(() => setMailCopied(false), 2600);
    return () => window.clearTimeout(t);
  }, [mailCopied]);

  const handleCopyAlias = async () => {
    const ok = await copyTextSafely(WAGNER_COMMUNITY.mercadoPagoAlias);
    if (ok) {
      setMpCopied(true);
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyTextSafely(WAGNER_COMMUNITY.email);
    if (ok) {
      setMailCopied(true);
    }
  };

  const cardPadding = compact ? 'p-2.5' : 'p-3.5';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {/* Instagram */}
      <a
        href={WAGNER_COMMUNITY.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="community-link-instagram"
        className={`group rounded-xl bg-zinc-950/95 hover:bg-zinc-900 border border-pink-500/35 hover:border-pink-400/70 ${cardPadding} flex items-center justify-between gap-2.5 transition-colors`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-pink-500/25 via-rose-500/20 to-amber-400/20 border border-pink-400/40 flex items-center justify-center text-pink-300 shrink-0">
            <Instagram className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-pink-300">
              Instagram
            </div>
            <div className="text-xs font-semibold text-white truncate">
              {WAGNER_COMMUNITY.instagramHandle}
            </div>
            <div className="text-[10px] text-zinc-400 truncate">
              Abrir perfil oficial
            </div>
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-pink-300 shrink-0" />
      </a>

      {/* TikTok */}
      <a
        href={WAGNER_COMMUNITY.tiktokUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="community-link-tiktok"
        className={`group rounded-xl bg-zinc-950/95 hover:bg-zinc-900 border border-cyan-500/35 hover:border-cyan-400/70 ${cardPadding} flex items-center justify-between gap-2.5 transition-colors`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
            <TikTokIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              TikTok
            </div>
            <div className="text-xs font-semibold text-white truncate">
              {WAGNER_COMMUNITY.tiktokHandle}
            </div>
            <div className="text-[10px] text-zinc-400 truncate">
              Abrir clips y jugadas
            </div>
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-cyan-300 shrink-0" />
      </a>

      {/* Gmail */}
      <div
        className={`rounded-xl bg-zinc-950/95 border border-amber-500/35 hover:border-amber-400/70 ${cardPadding} flex items-center justify-between gap-2 transition-colors`}
      >
        <a
          href={WAGNER_COMMUNITY.mailtoHref}
          data-testid="community-link-gmail"
          className="flex items-center gap-2.5 min-w-0 flex-1 group"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Gmail / Contacto
            </div>
            <div className="text-xs font-semibold text-white truncate group-hover:underline">
              {WAGNER_COMMUNITY.email}
            </div>
            <div className="text-[10px] text-zinc-400 truncate">
              {mailCopied ? '¡Correo copiado!' : 'Tocar para escribir mail'}
            </div>
          </div>
        </a>
        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label="Copiar correo wagnercartas@gmail.com"
          title="Copiar dirección de correo"
          className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-amber-300 shrink-0 cursor-pointer"
        >
          {mailCopied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Mercado Pago (Copy Alias) */}
      <button
        type="button"
        data-testid="community-copy-mp-btn"
        onClick={handleCopyAlias}
        className={`group w-full text-left rounded-xl ${
          mpCopied
            ? 'bg-emerald-950/60 border-emerald-400'
            : 'bg-zinc-950/95 hover:bg-zinc-900 border-sky-500/40 hover:border-sky-400/80'
        } border ${cardPadding} flex items-center justify-between gap-2.5 transition-colors cursor-pointer`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
              mpCopied
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                : 'bg-sky-500/15 border-sky-400/45 text-sky-300'
            }`}
          >
            <Wallet className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div
              className={`text-[11px] font-bold uppercase tracking-wider ${
                mpCopied ? 'text-emerald-300' : 'text-sky-300'
              }`}
            >
              Mercado Pago · Apoyo
            </div>
            <div className="text-xs font-bold text-white truncate font-mono">
              {mpCopied
                ? `¡Copiado: ${WAGNER_COMMUNITY.mercadoPagoAlias}!`
                : `Alias: ${WAGNER_COMMUNITY.mercadoPagoAlias}`}
            </div>
            <div className="text-[10px] text-zinc-400 truncate">
              {WAGNER_COMMUNITY.mercadoPagoHolder}
            </div>
          </div>
        </div>
        {mpCopied ? (
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : (
          <Copy className="w-4 h-4 text-zinc-400 group-hover:text-sky-300 shrink-0" />
        )}
      </button>
    </div>
  );
};

export const CommunityLegalAndSaveNotices: React.FC = () => {
  return (
    <div className="space-y-2.5">
      {/* Visible Legal & Image Rights Notice with explicit clickable Gmail */}
      <div className="rounded-xl bg-zinc-950/95 border border-amber-500/30 p-3 flex items-start gap-2.5 text-xs text-zinc-300 leading-relaxed">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-amber-200">
            Homenaje sin fines de lucro e imágenes:
          </strong>{' '}
          Proyecto independiente sin afiliación oficial con AFA ni los clubes
          mencionados. Si sos fotógrafo, titular de derechos o representás a un
          club y querés pedir el cambio o retiro de una imagen puntual,
          escribinos directo a{' '}
          <a
            href={WAGNER_COMMUNITY.mailtoHref}
            className="font-bold text-amber-300 underline underline-offset-2 hover:text-amber-200"
          >
            {WAGNER_COMMUNITY.email}
          </a>{' '}
          y lo resolvemos enseguida.
        </p>
      </div>

      {/* Clear Local Storage / Backup Warning */}
      <div
        data-testid="local-storage-warning-box"
        className="rounded-xl bg-sky-950/35 border border-sky-400/35 p-3 flex items-start gap-2.5 text-xs text-sky-100 leading-relaxed"
      >
        <HardDrive className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
        <p>
          <strong className="text-sky-200">Guardado en tu dispositivo:</strong>{' '}
          Tu álbum, mazo y trofeos se guardan en este navegador. Si vas a
          cambiar de celular o limpiar datos, descargá antes tu copia con{' '}
          <strong className="text-white">&ldquo;Exportar Respaldo (.json)&rdquo;</strong>{' '}
          en Opciones.
        </p>
      </div>
    </div>
  );
};

interface QuickFeedbackFormProps {
  defaultExpanded?: boolean;
}

export const QuickFeedbackForm: React.FC<QuickFeedbackFormProps> = ({
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [category, setCategory] = useState<FeedbackCategory>('idea_ayuda');
  const [device, setDevice] = useState<FeedbackDevice>('Celular');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);

  useEffect(() => {
    if (!copiedReport) return;
    const t = window.setTimeout(() => setCopiedReport(false), 2600);
    return () => window.clearTimeout(t);
  }, [copiedReport]);

  const validateAndPrepare = (): boolean => {
    if (message.trim().length < 5) {
      setFormError('Escribí al menos unas palabras para que podamos entenderte.');
      setPreparedMailto(null);
      return false;
    }
    setFormError(null);
    return true;
  };

  const handleCopyReport = async () => {
    if (!validateAndPrepare()) return;
    const { subject, body } = formatFeedbackReportText({
      category,
      device,
      message,
    });
    const ok = await copyTextSafely(`${subject}\n\n${body}`);
    if (ok) {
      setCopiedReport(true);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAndPrepare()) return;
    const href = buildFeedbackMailtoHref({ category, device, message });
    setPreparedMailto(href);
  };

  if (!expanded) {
    return (
      <button
        type="button"
        data-testid="open-quick-feedback-btn"
        onClick={() => setExpanded(true)}
        className="w-full py-2.5 px-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-amber-400/35 hover:border-amber-400/70 text-xs sm:text-sm font-bold text-amber-200 flex items-center justify-between gap-2 cursor-pointer transition-colors"
      >
        <span className="inline-flex items-center gap-2">
          <MessageSquarePlus className="w-4 h-4 text-amber-400 shrink-0" />
          Sugerir idea, dato de jugador o reportar error (3 pasos)
        </span>
        <span className="text-[11px] font-semibold text-amber-400 shrink-0">
          Abrir
        </span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmitForm}
      data-testid="quick-feedback-form"
      className="rounded-xl bg-zinc-950/95 border border-amber-400/40 p-3.5 sm:p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="w-4 h-4 text-amber-400 shrink-0" />
          <h3 className="font-display text-base font-bold text-white uppercase tracking-wide">
            Formulario Rápido · 3 Preguntas
          </h3>
        </div>
        {!defaultExpanded && (
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="text-[11px] font-semibold text-zinc-400 hover:text-white cursor-pointer"
          >
            Ocultar
          </button>
        )}
      </div>

      {/* Question 1 */}
      <div>
        <div className="text-[11px] font-bold text-zinc-200 mb-1.5">
          1. ¿Sobre qué nos querés escribir?
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {[
            { id: 'idea_ayuda' as const, label: 'Idea / Quiero ayudar' },
            { id: 'dato_imagen' as const, label: 'Dato / Foto jugador' },
            { id: 'error_tecnico' as const, label: 'Reportar un error' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`feedback-cat-${opt.id}`}
              onClick={() => setCategory(opt.id)}
              className={`px-2.5 py-2 rounded-lg border text-xs font-semibold text-center cursor-pointer transition-colors ${
                category === opt.id
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question 2 */}
      <div>
        <div className="text-[11px] font-bold text-zinc-200 mb-1.5">
          2. ¿Desde qué equipo estás jugando?
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(['Celular', 'PC / Notebook'] as const).map((dev) => (
            <button
              key={dev}
              type="button"
              data-testid={`feedback-device-${dev === 'Celular' ? 'mobile' : 'pc'}`}
              onClick={() => setDevice(dev)}
              className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                device === dev
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600'
              }`}
            >
              {dev}
            </button>
          ))}
        </div>
      </div>

      {/* Question 3 */}
      <div>
        <label
          htmlFor="quick-feedback-message"
          className="block text-[11px] font-bold text-zinc-200 mb-1"
        >
          3. Contanos brevemente (consejo, error o jugador):
        </label>
        <textarea
          id="quick-feedback-message"
          data-testid="quick-feedback-textarea"
          rows={2}
          maxLength={500}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            if (formError) setFormError(null);
            if (preparedMailto) setPreparedMailto(null);
          }}
          placeholder="Ej.: En mi celular me gustaría ver la historia de..."
          className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
        />
        {formError && (
          <p
            data-testid="quick-feedback-error"
            className="mt-1 text-xs font-semibold text-rose-400"
          >
            {formError}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          data-testid="quick-feedback-submit-btn"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-extrabold cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Preparar Mail a Gmail
        </button>

        <button
          type="button"
          data-testid="quick-feedback-copy-btn"
          onClick={handleCopyReport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 cursor-pointer"
        >
          {copiedReport ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          {copiedReport ? '¡Texto copiado!' : 'Copiar reporte'}
        </button>
      </div>

      {preparedMailto && (
        <div
          data-testid="quick-feedback-ready-box"
          className="rounded-lg bg-emerald-950/50 border border-emerald-400/50 p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200"
        >
          <span>¡Listo! Tocá para abrir tu correo dirigido a {WAGNER_COMMUNITY.email}:</span>
          <a
            href={preparedMailto}
            data-testid="quick-feedback-mailto-link"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-extrabold"
          >
            <Mail className="w-3.5 h-3.5" />
            Abrir App de Correo
          </a>
        </div>
      )}
    </form>
  );
};

interface CommunitySupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCreatorLetter?: () => void;
}

export const CommunitySupportModal: React.FC<CommunitySupportModalProps> = ({
  isOpen,
  onClose,
  onOpenCreatorLetter,
}) => {
  const theme = getWagnerTheme();

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Comunidad, contacto y apoyo voluntario"
      data-testid="community-support-modal"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="obsidian-panel max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-amber-400/50 p-5 sm:p-7 space-y-4 my-auto shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Wagner Cartas · Hecho a Pulmón
              </div>
              <h2 className="font-display text-2xl font-bold text-white leading-tight">
                Redes, Contacto y Apoyo Voluntario
              </h2>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-community-modal-btn"
            onClick={onClose}
            aria-label="Cerrar ventana de comunidad y apoyo"
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
          <strong className="text-amber-200">Proyecto unipersonal y gratuito:</strong>{' '}
          {WAGNER_COMMUNITY.creatorSoloNote}
        </p>

        <CommunityChannelsGrid />

        <QuickFeedbackForm />

        <CommunityLegalAndSaveNotices />

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {onOpenCreatorLetter ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCreatorLetter();
              }}
              className="px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-amber-400/40 text-xs font-bold text-amber-300 cursor-pointer"
            >
              Leer Carta del Creador
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer ${theme.primaryBtn}`}
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
