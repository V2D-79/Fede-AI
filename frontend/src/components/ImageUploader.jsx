import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiUpload, HiX, HiPhotograph } from 'react-icons/hi';
import { validateFileType, validateFileSize } from '../utils/validators';
import './ImageUploader.css';

export default function ImageUploader({ onImageSelect, maxSizeMB = 10, accept = 'image/jpeg,image/png,image/webp' }) {
  const [preview, setPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleFile = useCallback((file) => {
    setError('');
    
    if (!validateFileType(file)) {
      setError('Please upload a valid image file (JPG, PNG, or WebP).');
      return;
    }
    
    if (!validateFileSize(file, maxSizeMB)) {
      setError(`Image too large. Maximum size is ${maxSizeMB}MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
    onImageSelect?.(file);
  }, [onImageSelect, maxSizeMB]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
  };

  const clearImage = () => {
    setPreview(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
    onImageSelect?.(null);
  };

  return (
    <div className="image-uploader">
      <AnimatePresence mode="wait">
        {preview ? (
          <motion.div
            className="image-uploader__preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            key="preview"
          >
            <img src={preview} alt="Upload preview" className="image-uploader__image" />
            <button className="image-uploader__clear" onClick={clearImage} aria-label="Remove image">
              <HiX size={16} />
            </button>
          </motion.div>
        ) : (
          <motion.div
            className={`image-uploader__dropzone ${isDragging ? 'image-uploader__dropzone--active' : ''}`}
            onClick={() => inputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            key="dropzone"
            role="button"
            aria-label="Upload image"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          >
            <div className="image-uploader__icon">
              {isDragging ? <HiUpload size={40} /> : <HiPhotograph size={40} />}
            </div>
            <p className="image-uploader__text">
              {isDragging ? 'Drop your image here' : 'Drag and drop an image'}
            </p>
            <p className="image-uploader__subtext">
              or <span className="image-uploader__browse">click to browse</span>
            </p>
            <p className="image-uploader__formats">
              JPG, PNG, WebP — Max {maxSizeMB}MB
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.p
          className="image-uploader__error"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="image-uploader__input"
        aria-hidden="true"
      />
    </div>
  );
}
