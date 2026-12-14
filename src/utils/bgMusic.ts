export type BgMusicTrackId = 'bgm-1' | 'bgm-2';

export interface BgMusicTrackOption {
  id: BgMusicTrackId;
  label: string;
  title: string;
  kind: 'jukebox' | 'audio';
  src?: string;
  sourceUrl?: string;
}

export const BG_MUSIC_TRACKS: BgMusicTrackOption[] = [
  {
    id: 'bgm-1',
    label: 'background music 1',
    title: 'outsourced jukebox track',
    kind: 'jukebox',
    sourceUrl: 'https://tinyurl.com/2al8vo3q',
  },
  {
    id: 'bgm-2',
    label: 'background music 2',
    title: 'chromatic mallet arcade',
    kind: 'audio',
    src: '/assets/aistudio/Chromatic_Mallet_Arcade__mp3cut.net__192d0193.mp3',
  },
];

export function isBgMusicTrackId(value: string | null | undefined): value is BgMusicTrackId {
  return value === 'bgm-1' || value === 'bgm-2';
}

export function getBgMusicTrack(id: BgMusicTrackId): BgMusicTrackOption {
  return BG_MUSIC_TRACKS.find((track) => track.id === id) || BG_MUSIC_TRACKS[0];
}
