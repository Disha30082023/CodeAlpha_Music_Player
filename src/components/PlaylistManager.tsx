import React, { useState } from 'react';
import { Playlist } from '../types';

interface PlaylistManagerProps {
  playlists: Playlist[];
  currentPlaylistId: string | null;
  onPlaylistSelect: (playlistId: string | null) => void;
  onPlaylistCreate: (name: string) => void;
  onPlaylistDelete: (playlistId: string) => void;
}

const PlaylistManager: React.FC<PlaylistManagerProps> = ({
  playlists,
  currentPlaylistId,
  onPlaylistSelect,
  onPlaylistCreate,
  onPlaylistDelete
}) => {
  const [showModal, setShowModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const handleCreatePlaylist = () => {
    if (newPlaylistName.trim()) {
      onPlaylistCreate(newPlaylistName.trim());
      setNewPlaylistName('');
      setShowModal(false);
    }
  };

  return (
    <>
      <section className="playlist-section">
        <div className="playlist-header">
          <h2>Playlists</h2>
          <button onClick={() => setShowModal(true)} className="new-playlist-btn">
            + New Playlist
          </button>
        </div>
        <ul id="playlists">
          {playlists.length === 0 ? (
            <li>No playlists created</li>
          ) : (
            playlists.map((playlist) => (
              <li
                key={playlist.id}
                className={currentPlaylistId === playlist.id ? 'active-playlist' : ''}
                onClick={() => onPlaylistSelect(
                  currentPlaylistId === playlist.id ? null : playlist.id
                )}
              >
                <span className="playlist-name">{playlist.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlaylistDelete(playlist.id);
                  }}
                  className="delete-playlist-btn"
                >
                  ✖
                </button>
              </li>
            ))
          )}
        </ul>
      </section>

      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h3>Create New Playlist</h3>
            <input
              type="text"
              placeholder="Playlist name"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCreatePlaylist()}
              autoFocus
            />
            <div className="modal-buttons">
              <button onClick={handleCreatePlaylist}>Create</button>
              <button onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PlaylistManager;