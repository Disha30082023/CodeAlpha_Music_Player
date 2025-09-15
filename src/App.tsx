import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Song, Playlist, PlayerState } from './types';
import FileUpload from './components/FileUpload';
import SongList from './components/SongList';
import PlaylistManager from './components/PlaylistManager';
import MusicPlayer from './components/MusicPlayer';
import './App.css';

function App() {
  const [songs, setSongs] = useLocalStorage<Song[]>('songs', []);
  const [playlists, setPlaylists] = useLocalStorage<Playlist[]>('playlists', []);
  const [darkMode, setDarkMode] = useLocalStorage('darkMode', false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBy, setFilterBy] = useState<'all' | 'genre' | 'artist'>('all');
  const [filterValue, setFilterValue] = useState('');
  const [currentPlaylistId, setCurrentPlaylistId] = useState<string | null>(null);
  const [playerState, setPlayerState] = useState<PlayerState>({
    currentSongIndex: -1,
    isPlaying: false,
    volume: 0.8,
    progress: 0,
    currentTime: 0,
    duration: 0
  });

  // Apply dark mode class to body
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  const handleFilesUpload = (newSongs: Song[]) => {
    setSongs(prev => [...prev, ...newSongs]);
  };

  const handlePlaySong = (index: number) => {
    setPlayerState(prev => ({
      ...prev,
      currentSongIndex: index,
      isPlaying: true
    }));
  };

  const handlePlayPause = () => {
    setPlayerState(prev => ({
      ...prev,
      isPlaying: !prev.isPlaying
    }));
  };

  const handleNext = () => {
    if (songs.length === 0) return;
    setPlayerState(prev => ({
      ...prev,
      currentSongIndex: (prev.currentSongIndex + 1) % songs.length,
      isPlaying: true
    }));
  };

  const handlePrevious = () => {
    if (songs.length === 0) return;
    setPlayerState(prev => ({
      ...prev,
      currentSongIndex: (prev.currentSongIndex - 1 + songs.length) % songs.length,
      isPlaying: true
    }));
  };

  const handleVolumeChange = (volume: number) => {
    setPlayerState(prev => ({ ...prev, volume }));
  };

  const handleSeek = (progress: number) => {
    setPlayerState(prev => ({ ...prev, progress }));
  };

  const handleTimeUpdate = (currentTime: number, duration: number) => {
    setPlayerState(prev => ({
      ...prev,
      currentTime,
      duration,
      progress: duration > 0 ? (currentTime / duration) * 100 : 0
    }));
  };

  const handlePlaylistCreate = (name: string) => {
    const newPlaylist: Playlist = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      songIds: []
    };
    setPlaylists(prev => [...prev, newPlaylist]);
  };

  const handlePlaylistDelete = (playlistId: string) => {
    setPlaylists(prev => prev.filter(p => p.id !== playlistId));
    if (currentPlaylistId === playlistId) {
      setCurrentPlaylistId(null);
    }
  };

  const handleAddToPlaylist = (playlistId: string, songId: string) => {
    setPlaylists(prev => prev.map(playlist =>
      playlist.id === playlistId && !playlist.songIds.includes(songId)
        ? { ...playlist, songIds: [...playlist.songIds, songId] }
        : playlist
    ));
  };

  const handleRemoveFromPlaylist = (playlistId: string, songId: string) => {
    setPlaylists(prev => prev.map(playlist =>
      playlist.id === playlistId
        ? { ...playlist, songIds: playlist.songIds.filter(id => id !== songId) }
        : playlist
    ));
  };

  const filteredSongs = currentPlaylistId
    ? songs.filter(song => {
        const playlist = playlists.find(p => p.id === currentPlaylistId);
        return playlist?.songIds.includes(song.id);
      })
    : songs;

  return (
    <div className="app">
      <header>
        <h1>Modern Music Player</h1>
        <button
          onClick={() => setDarkMode(prev => !prev)}
          className="theme-toggle"
          aria-label="Toggle dark mode"
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </header>

      <FileUpload onFilesUpload={handleFilesUpload} />

      <section className="search-filter">
        <input
          type="text"
          placeholder="Search by title or artist..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          value={filterBy}
          onChange={(e) => {
            setFilterBy(e.target.value as 'all' | 'genre' | 'artist');
            setFilterValue('');
          }}
        >
          <option value="all">All Categories</option>
          <option value="genre">Filter by Genre</option>
          <option value="artist">Filter by Artist</option>
        </select>
        <input
          type="text"
          placeholder={filterBy === 'all' ? 'Type to filter...' : `Filter by ${filterBy}...`}
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          disabled={filterBy === 'all'}
        />
      </section>

      <PlaylistManager
        playlists={playlists}
        currentPlaylistId={currentPlaylistId}
        onPlaylistSelect={setCurrentPlaylistId}
        onPlaylistCreate={handlePlaylistCreate}
        onPlaylistDelete={handlePlaylistDelete}
      />

      <SongList
        songs={filteredSongs}
        playlists={playlists}
        currentPlaylistId={currentPlaylistId}
        onPlaySong={handlePlaySong}
        onAddToPlaylist={handleAddToPlaylist}
        onRemoveFromPlaylist={handleRemoveFromPlaylist}
        searchQuery={searchQuery}
        filterBy={filterBy}
        filterValue={filterValue}
      />

      <MusicPlayer
        songs={filteredSongs}
        currentSongIndex={playerState.currentSongIndex}
        isPlaying={playerState.isPlaying}
        volume={playerState.volume}
        progress={playerState.progress}
        onPlayPause={handlePlayPause}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onVolumeChange={handleVolumeChange}
        onSeek={handleSeek}
        onTimeUpdate={handleTimeUpdate}
      />
    </div>
  );
}

export default App;