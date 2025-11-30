import React, { useState, useEffect } from 'react';
import '../styles.css';

const EventInputModal = ({ isOpen, onClose, onSubmit, title, placeholder }) => {
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (isOpen) {
      setInputValue('');
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSubmit(inputValue.trim());
      setInputValue('');
      onClose();
    }
  };

  const handleCancel = () => {
    setInputValue('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">{title}</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            className="modal-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={placeholder}
            autoFocus
          />
          <div className="modal-buttons">
            <button type="button" className="modal-button cancel" onClick={handleCancel}>
              キャンセル
            </button>
            <button type="submit" className="modal-button submit">
              追加
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ConfirmModal = ({ isOpen, onClose, onConfirm, message }) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3 className="modal-title">確認</h3>
        <p className="modal-message">{message}</p>
        <div className="modal-buttons">
          <button type="button" className="modal-button cancel" onClick={onClose}>
            キャンセル
          </button>
          <button type="button" className="modal-button delete" onClick={handleConfirm}>
            削除
          </button>
        </div>
      </div>
    </div>
  );
};

export { EventInputModal, ConfirmModal };

