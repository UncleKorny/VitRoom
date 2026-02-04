import React, { useEffect } from 'react';
import './ClassesCreateClassModal.css';

export default function ClassesCreateClassModal({ isOpen, onClose, onDone, children }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
      if (event.key === 'Enter') {
        onDone();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, onDone]);
  return (
    <div className={`classes-modal-backdrop ${isOpen ? "show" : ""}`} onClick={onClose}>
      <div className={`classes-modal-content ${isOpen ? "show" : ""}`} onClick={(e) => e.stopPropagation()}>
        <button className="classes-modal-close-btn" onClick={onClose}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 1L13 13M1 13L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <div className="classes-create-class-form">{children}</div>
      </div>
    </div>
  )
}