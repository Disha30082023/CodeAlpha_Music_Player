import React, { useRef, useEffect } from 'react';
import { Song, PlayerState } from '../types';

interface MusicPlayerProps {
  songs: Song[];
  currentSongIndex: number;
  isPlaying: boolean;
  volume: number;
  progress: number;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onVolumeChange: (volume: number) => void;
  onSeek: (progress: number) => void;
  onTimeUpdate: (currentTime: number, duration: number) => void;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({
  songs,
  currentSongIndex,
  isPlaying,
  volume,
  progress,
  onPlayPause,
  onNext,
  onPrevious,
  onVolumeChange,
  onSeek,
  onTimeUpdate
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentSong = songs[currentSongIndex];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      onTimeUpdate(audio.currentTime, audio.duration);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleTimeUpdate);
    audio.addEventListener('ended', onNext);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleTimeUpdate);
      audio.removeEventListener('ended', onNext);
    };
  }, [onNext, onTimeUpdate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentSongIndex]);

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const percent = parseFloat(e.target.value);
    onSeek(percent);
    if (audioRef.current) {
      audioRef.current.currentTime = (percent / 100) * audioRef.current.duration;
    }
  };

  return (
    <section className="player-section">
      <audio
        ref={audioRef}
        src={currentSong?.src}
        preload="metadata"
      />
      
      <div className="player-info">
        <div id="current-title">{currentSong?.title || 'No song selected'}</div>
        <div id="current-artist">{currentSong?.artist || ''}</div>
      </div>

      <div className="controls">
        <button onClick={onPrevious} disabled={songs.length === 0}>⏮️</button>
        <button onClick={onPlayPause} disabled={songs.length === 0}>
          {isPlaying ? '⏸️' : '▶️'}
        </button>
        <button onClick={onNext} disabled={songs.length === 0}>⏭️</button>
      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={progress}
        onChange={handleSeek}
        disabled={songs.length === 0}
      />

      <div className="time-info">
        <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
        <span> / </span>
        <span>{formatTime(audioRef.current?.duration || 0)}</span>
      </div>

      <div className="volume-control">
        <label>Volume</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
        />
      </div>
    </section>
  );
};

export default MusicPlayer;