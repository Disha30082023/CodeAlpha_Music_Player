import React from 'react';
import { Song } from '../types';

interface FileUploadProps {
  onFilesUpload: (songs: Song[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFilesUpload }) => {
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newSongs: Song[] = [];
    
    Array.from(files).forEach((file) => {
      if (file.type.startsWith('audio/')) {
        const filename = file.name.replace(/\.[^/.]+$/, '');
        const parts = filename.split('-');
        
        newSongs.push({
          id: Math.random().toString(36).substr(2, 9),
          title: parts[0]?.trim() || 'Unknown Title',
          artist: parts[1]?.trim() || 'Unknown Artist',
          genre: parts[2]?.trim() || 'Unknown Genre',
          src: URL.createObjectURL(file),
        });
      }
    });

    onFilesUpload(newSongs);
    event.target.value = '';
  };

  return (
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
  );
};

export default FileUpload;