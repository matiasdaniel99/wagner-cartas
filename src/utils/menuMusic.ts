import { AppScreen } from '../types/game';

export interface MenuMusicTrack {
  id: string;
  title: string;
  src: string;
}

export const MENU_MUSIC_TRACKS: readonly MenuMusicTrack[] = [
  {
    id: 'esta-locuraaa',
    title: 'Esta Locuraaa',
    src: '/assets/aistudio/esta_locuraaa_d5a3900f.mp3',
  },
  {
    id: 'quiero-la-3ra',
    title: 'Muchachos (Quiero la 3ra)',
    src: '/assets/aistudio/quiero_la_3ra_7110d693.mp3',
  },
  {
    id: 'toco-y-me-voy',
    title: 'Toco y Me Voy',
    src: '/assets/aistudio/toco_y_me_voy_cbe60942.mp3',
  },
  {
    id: 'baila-de-la-gambeta',
    title: 'Baila de la Gambeta',
    src: '/assets/aistudio/baila_de_la_gambeta_f9b3be39.mp3',
  },
  {
    id: 'maradooo-marado',
    title: 'Maradooo, Maradó',
    src: '/assets/aistudio/maradooo_marado_1f24010d.mp3',
  },
  {
    id: 'la-mano-de-dios',
    title: 'La Mano de Dios',
    src: '/assets/aistudio/la_mano_de_dios_63545218.mp3',
  },
  {
    id: 'quiero-robarle-un-gol',
    title: 'Quiero Robarle un Gol al Ladrón',
    src: '/assets/aistudio/quiero_robarle_un_gol_al_ladron_4b914e84.mp3',
  },
  {
    id: 'formidable',
    title: 'Formidable',
    src: '/assets/aistudio/formidable_26a61bd4.mp3',
  },
];

export const DEFAULT_MENU_MUSIC_VOLUME = 0.35;

export function isMenuMusicScreen(screen: AppScreen): boolean {
  return screen !== 'match';
}

export function clampMenuMusicVolume(volume?: number): number {
  if (typeof volume !== 'number' || Number.isNaN(volume)) {
    return DEFAULT_MENU_MUSIC_VOLUME;
  }
  return Math.max(0, Math.min(1, volume));
}

export function getNextMenuTrackIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  const normalized = ((Math.floor(currentIndex) % total) + total) % total;
  return (normalized + 1) % total;
}

export function getPreviousMenuTrackIndex(currentIndex: number, total: number): number {
  if (total <= 0) return 0;
  const normalized = ((Math.floor(currentIndex) % total) + total) % total;
  return (normalized - 1 + total) % total;
}

export function getInitialMenuTrackIndex(
  total: number,
  rng: () => number = Math.random,
): number {
  if (total <= 1) return 0;
  const r = rng();
  const clamped = Number.isFinite(r) ? Math.max(0, Math.min(0.999999, r)) : 0;
  return Math.floor(clamped * total);
}

export interface MenuMusicSnapshot {
  trackIndex: number;
  track: MenuMusicTrack;
  isPlaying: boolean;
  active: boolean;
  ducked: boolean;
}

type Listener = (snapshot: MenuMusicSnapshot) => void;

class MenuMusicPlayer {
  private audio: HTMLAudioElement | null = null;
  private trackIndex = getInitialMenuTrackIndex(MENU_MUSIC_TRACKS.length);
  private desiredActive = false;
  private desiredVolume = DEFAULT_MENU_MUSIC_VOLUME;
  private ducked = false;
  private hasGesture = false;
  private gestureAttached = false;
  private previewListenerAttached = false;
  private consecutiveErrors = 0;
  private listeners = new Set<Listener>();

  private notify() {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  getSnapshot(): MenuMusicSnapshot {
    const track =
      MENU_MUSIC_TRACKS[this.trackIndex] ?? MENU_MUSIC_TRACKS[0];
    return {
      trackIndex: this.trackIndex,
      track,
      isPlaying: Boolean(this.audio && !this.audio.paused),
      active: this.desiredActive,
      ducked: this.ducked,
    };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private attachListeners() {
    if (typeof window === 'undefined') return;
    if (!this.gestureAttached) {
      this.gestureAttached = true;
      const unlock = () => {
        this.hasGesture = true;
        if (this.desiredActive && !this.ducked) {
          this.tryStartAudio();
        }
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('keydown', unlock, true);
        window.removeEventListener('click', unlock, true);
      };
      window.addEventListener('pointerdown', unlock, true);
      window.addEventListener('keydown', unlock, true);
      window.addEventListener('click', unlock, true);
    }

    if (!this.previewListenerAttached) {
      this.previewListenerAttached = true;
      window.addEventListener('wagner-preview-audio', (evt: Event) => {
        const custom = evt as CustomEvent<{ active?: boolean }>;
        this.setDucked(Boolean(custom.detail?.active));
      });
    }
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') {
      return null;
    }
    if (this.audio) return this.audio;

    const audio = new Audio();
    audio.preload = 'none';
    audio.loop = false;
    audio.volume = this.desiredVolume;
    const initialSrc = MENU_MUSIC_TRACKS[this.trackIndex]?.src ?? '';
    if (initialSrc) {
      audio.src = initialSrc;
      audio.setAttribute('data-track-src', initialSrc);
    }

    audio.addEventListener('ended', () => {
      this.consecutiveErrors = 0;
      this.advanceInternal(1, true);
    });

    audio.addEventListener('play', () => {
      this.consecutiveErrors = 0;
      this.hasGesture = true;
      this.notify();
    });

    audio.addEventListener('pause', () => {
      this.notify();
    });

    audio.addEventListener('error', () => {
      this.consecutiveErrors += 1;
      if (
        this.desiredActive &&
        !this.ducked &&
        this.consecutiveErrors < MENU_MUSIC_TRACKS.length
      ) {
        this.advanceInternal(1, true);
      } else {
        this.notify();
      }
    });

    this.audio = audio;
    return audio;
  }

  private tryStartAudio() {
    if (!this.desiredActive || this.ducked) return;

    const audio = this.ensureAudio();
    if (!audio) return;

    const targetTrack = MENU_MUSIC_TRACKS[this.trackIndex] ?? MENU_MUSIC_TRACKS[0];
    if (!targetTrack) return;

    const currentUrl = audio.getAttribute('data-track-src');
    if (currentUrl !== targetTrack.src) {
      audio.src = targetTrack.src;
      audio.setAttribute('data-track-src', targetTrack.src);
      audio.currentTime = 0;
    }

    audio.volume = this.desiredVolume;
    if (audio.paused) {
      void audio.play().catch(() => {
        // Browser blocked autoplay before first gesture; gesture listener will start it
      });
    }
  }

  private pauseAudio() {
    if (!this.audio) return;
    if (!this.audio.paused) {
      this.audio.pause();
    }
  }

  private advanceInternal(delta: 1 | -1, shouldPlayIfActive: boolean) {
    const total = MENU_MUSIC_TRACKS.length;
    if (total === 0) return;
    this.trackIndex =
      delta === 1
        ? getNextMenuTrackIndex(this.trackIndex, total)
        : getPreviousMenuTrackIndex(this.trackIndex, total);

    const nextTrack = MENU_MUSIC_TRACKS[this.trackIndex];
    if (this.audio && nextTrack) {
      this.audio.src = nextTrack.src;
      this.audio.setAttribute('data-track-src', nextTrack.src);
      this.audio.currentTime = 0;
      this.audio.volume = this.desiredVolume;
    }

    this.notify();
    if (shouldPlayIfActive && this.desiredActive && !this.ducked) {
      this.tryStartAudio();
    }
  }

  sync(options: { active: boolean; volume?: number }) {
    this.attachListeners();
    this.desiredVolume = clampMenuMusicVolume(options.volume);
    const wasActive = this.desiredActive;
    this.desiredActive = options.active;

    if (this.audio) {
      this.audio.volume = this.desiredVolume;
    }

    if (!this.desiredActive || this.ducked) {
      this.pauseAudio();
      if (wasActive !== this.desiredActive) {
        this.notify();
      }
      return;
    }

    this.tryStartAudio();
    if (wasActive !== this.desiredActive) {
      this.notify();
    }
  }

  setDucked(ducked: boolean) {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    if (ducked) {
      this.pauseAudio();
    } else if (this.desiredActive) {
      this.tryStartAudio();
    }
    this.notify();
  }

  nextTrack() {
    this.hasGesture = true;
    this.consecutiveErrors = 0;
    this.advanceInternal(1, true);
  }

  prevTrack() {
    this.hasGesture = true;
    this.consecutiveErrors = 0;
    this.advanceInternal(-1, true);
  }

  selectTrack(index: number) {
    const total = MENU_MUSIC_TRACKS.length;
    if (total === 0) return;
    this.hasGesture = true;
    this.consecutiveErrors = 0;
    this.trackIndex = ((Math.floor(index) % total) + total) % total;
    const targetTrack = MENU_MUSIC_TRACKS[this.trackIndex];
    if (this.audio && targetTrack) {
      this.audio.src = targetTrack.src;
      this.audio.setAttribute('data-track-src', targetTrack.src);
      this.audio.currentTime = 0;
      this.audio.volume = this.desiredVolume;
    }
    this.notify();
    if (this.desiredActive && !this.ducked) {
      this.tryStartAudio();
    }
  }
}

export const menuMusicPlayer = new MenuMusicPlayer();
