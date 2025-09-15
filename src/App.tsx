import React, { useState, useEffect, useRef } from 'react';
import './App.css';

interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  src: string;
}

interface Playlist {
  id: string;
  name: string;
  songIds: string[];
}

function App() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [currentSongIndex, setCurrentSongIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [progress, setProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [currentPlaylistId, setCurrentPlaylistId] = useState<string | null>(null);
  const [filterBy, setFilterBy] = useState<'all' | 'genre' | 'artist'>('all');
  const [filterValue, setFilterValue] = useState('');

  const audioRef = useRef<HTMLAudioElement>(null);

  // Helper functions
  const createId = () => Math.random().toString(36).substr(2, 9);

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Load from localStorage
  useEffect(() => {
    const savedSongs = localStorage.getItem('songs');
    const savedPlaylists = localStorage.getItem('playlists');
    const savedDarkMode = localStorage.getItem('darkMode');
    const savedVolume = localStorage.getItem('volume');

    if (savedSongs) setSongs(JSON.parse(savedSongs));
    if (savedPlaylists) setPlaylists(JSON.parse(savedPlaylists));
    if (savedDarkMode) setDarkMode(savedDarkMode === 'true');
    if (savedVolume) setVolume(parseFloat(savedVolume));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('songs', JSON.stringify(songs));
    localStorage.setItem('playlists', JSON.stringify(playlists));
    localStorage.setItem('darkMode', darkMode.toString());
    localStorage.setItem('volume', volume.toString());
  }, [songs, playlists, darkMode, volume]);

  // Audio controls
  const playSong = (index: number) => {
    setCurrentSongIndex(index);
    setIsPlaying(true);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    if (songs.length === 0) return;
    const nextIndex = (currentSongIndex + 1) % songs.length;
    setCurrentSongIndex(nextIndex);
  };

  const playPrev = () => {
    if (songs.length === 0) return;
    const prevIndex = (currentSongIndex - 1 + songs.length) % songs.length;
    setCurrentSongIndex(prevIndex);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newSongs: Song[] = [];
    Array.from(files).forEach(file => {
      if (file.type.startsWith('audio/')) {
        const filename = file.name.replace(/\.[^/.]+$/, "");
        const parts = filename.split('-');
        
        newSongs.push({
          id: createId(),
          title: parts[0]?.trim() || 'Unknown Title',
          artist: parts[1]?.trim() || 'Unknown Artist',
          genre: parts[2]?.trim() || 'Unknown Genre',
          src: URL.createObjectURL(file)
        });
      }
    });

    setSongs(prev => [...prev, ...newSongs]);
    event.target.value = '';
  };

  const createPlaylist = () => {
    if (!newPlaylistName.trim()) return;
    
    const newPlaylist: Playlist = {
      id: createId(),
      name: newPlaylistName.trim(),
      songIds: []
    };
    
    setPlaylists(prev => [...prev, newPlaylist]);
    setNewPlaylistName('');
    setShowPlaylistModal(false);
  };

  const addToPlaylist = (playlistId: string, songId: string) => {
    setPlaylists(prev => prev.map(playlist => 
      playlist.id === playlistId && !playlist.songIds.includes(songId)
        ? { ...playlist, songIds: [...playlist.songIds, songId] }
        : playlist
    ));
  };

  const removeFromPlaylist = (playlistId: string, songId: string) => {
    setPlaylists(prev => prev.map(playlist => 
      playlist.id === playlistId
        ? { ...playlist, songIds: playlist.songIds.filter(id => id !== songId) }
        : playlist
    ));
  };

  const filteredSongs = songs.filter(song => {
    const matchesSearch = song.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         song.artist.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFilter = true;
    if (filterBy === 'genre' && filterValue) {
      matchesFilter = song.genre.toLowerCase().includes(filterValue.toLowerCase());
    } else if (filterBy === 'artist' && filterValue) {
      matchesFilter = song.artist.toLowerCase().includes(filterValue.toLowerCase());
    }
    
    return matchesSearch && matchesFilter;
  });

  const currentSong = songs[currentSongIndex];

  return (
    <div className={`app ${darkMode ? 'dark' : ''}`}>
      <header>
        <h1>Modern Music Player</h1>
        <button onClick={() => setDarkMode(!darkMode)} className="theme-toggle">
          {darkMode ? '☀️' : '🌙'}
        </button>
      </header>

      <section className="upload-section">
        <label htmlFor="file-upload" className="upload-label">
          Upload Music Files
        </label>
        <input
          type="file"
          id="file-upload"
          accept="audio/*"
          multiple
          onChange={handleFileUpload}
        />
      </section>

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

      <section className="playlist-section">
        <div className="playlist-header">
          <h2>Playlists</h2>
          <button onClick={() => setShowPlaylistModal(true)}>+ New Playlist</button>
        </div>
        <ul>
          {playlists.map(playlist => (
            <li
              key={playlist.id}
              className={currentPlaylistId === playlist.id ? 'active' : ''}
              onClick={() => setCurrentPlaylistId(
                currentPlaylistId === playlist.id ? null : playlist.id
              )}
            >
              {playlist.name}
            </li>
          ))}
        </ul>
      </section>

      <section className="music-list-section">
        <h2>Music Library</h2>
        <ul>
          {filteredSongs.map((song, index) => (
            <li key={song.id} onClick={() => playSong(index)}>
              <div className="song-info">
                <div className="song-title">{song.title}</div>
                <div className="song-meta">{song.artist} • {song.genre}</div>
              </div>
              {playlists.length > 0 && (
                <select
                  onChange={(e) => addToPlaylist(e.target.value, song.id)}
                  onClick={(e) => e.stopPropagation()}
                >
                  <option value="">Add to playlist...</option>
                  {playlists.map(playlist => (
                    <option key={playlist.id} value={playlist.id}>
                      {playlist.name}
                    </option>
                  ))}
                </select>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="player-section">
        <div className="player-info">
          <div className="current-title">
            {currentSong?.title || 'No song selected'}
          </div>
          <div className="current-artist">
            {currentSong?.artist}
          </div>
        </div>
        
        <audio
          ref={audioRef}
          src={currentSong?.src}
          onTimeUpdate={(e) => setProgress((e.currentTarget.currentTime / e.currentTarget.duration) * 100)}
          onEnded={playNext}
        />
        
        <div className="controls">
          <button onClick={playPrev}>⏮️</button>
          <button onClick={togglePlayPause}>
            {isPlaying ? '⏸️' : '▶️'}
          </button>
          <button onClick={playNext}>⏭️</button>
        </div>
        
        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={(e) => {
            const newProgress = parseInt(e.target.value);
            setProgress(newProgress);
            if (audioRef.current) {
              audioRef.current.currentTime = (newProgress / 100) * audioRef.current.duration;
            }
          }}
        />
        
        <div className="time-info">
          <span>
            {audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}
          </span>
          {' / '}
          <span>
            {audioRef.current ? formatTime(audioRef.current.duration) : '0:00'}
          </span>
        </div>
        
        <div className="volume-control">
          <label>Volume</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => {
              const newVolume = parseFloat(e.target.value);
              setVolume(newVolume);
              if (audioRef.current) {
                audioRef.current.volume = newVolume;
              }
            }}
          />
        </div>
      </section>

      {showPlaylistModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>Create New Playlist</h3>
            <input
              type="text"
              placeholder="Playlist name"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && createPlaylist()}
            />
            <div className="modal-buttons">
              <button onClick={createPlaylist}>Create</button>
              <button onClick={() => setShowPlaylistModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;