export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  src: string;
  duration?: number;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
}

export interface PlayerState {
  currentSongIndex: number;
  isPlaying: boolean;
  volume: number;
  progress: number;
  currentTime: number;
  duration: number;
}