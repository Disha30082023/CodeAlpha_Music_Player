import React from 'react';
import { Song, Playlist } from '../types';

interface SongListProps {
  songs: Song[];
  playlists: Playlist[];
  currentPlaylistId: string | null;
  onPlaySong: (index: number) => void;
  onAddToPlaylist: (playlistId: string, songId: string) => void;
  onRemoveFromPlaylist: (playlistId: string, songId: string) => void;
  searchQuery: string;
  filterBy: 'all' | 'genre' | 'artist';
  filterValue: string;
}

const SongList: React.FC<SongListProps> = ({
  songs,
  playlists,
  currentPlaylistId,
  onPlaySong,
  onAddToPlaylist,
  onRemoveFromPlaylist,
  searchQuery,
  filterBy,
  filterValue
}) => {
  const filteredSongs = songs.filter((song) => {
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

  return (
    <section className="music-list-section">
      <h2>Music Library</h2>
      <ul id="music-list">
        {filteredSongs.length === 0 ? (
          <li>No songs found</li>
        ) : (
          filteredSongs.map((song, index) => (
            <li key={song.id} onClick={() => onPlaySong(index)}>
              <div className="song-info">
                <div className="song-title">{song.title}</div>
                <div className="song-meta">
                  {song.artist} • {song.genre}
                </div>
              </div>
              {playlists.length > 0 && (
                currentPlaylistId ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFromPlaylist(currentPlaylistId, song.id);
                    }}
                    className="remove-btn"
                  >
                    Remove
                  </button>
                ) : (
                  <select
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      if (e.target.value) {
                        onAddToPlaylist(e.target.value, song.id);
                        e.target.value = '';
                      }
                    }}
                  >
                    <option value="">Add to playlist...</option>
                    {playlists.map((playlist) => (
                      <option key={playlist.id} value={playlist.id}>
                        {playlist.name}
                      </option>
                    ))}
                  </select>
                )
              )}
            </li>
          ))
        )}
      </ul>
    </section>
  );
};

export default SongList;