import React, { useEffect, useRef, useState } from 'react';
import './ClassCard.css';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import ClassesDropdownSettings from '../modals/ClassesDropdownSettings';
import axios from 'axios';
import ClassesCreateClassModal from '../modals/ClassesCreateClassModal';

export default function ClassCard({ classes, refreshCourses }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const buttonRef = useRef(null)
  const dropdownRef = useRef(null)
  const [dropdownPosition, setDropdownPosition] = useState(null);
  const [classDescription, setClassDescription] = useState();
  const [classTitle, setClassTitle] = useState();
  const [isEditClassModalOpen, setisEditClassModalOpen] = useState(false);
  const { user } = useAuth();
  const toggleDropdown = () => {
    const buttonRect = buttonRef.current.getBoundingClientRect();
    const containerRect = dropdownRef.current.getBoundingClientRect();

    setDropdownPosition({
      top: buttonRect.bottom - containerRect.top,
      left: buttonRect.left - containerRect.left - 210,
    });

    setIsDropdownOpen(prev => !prev);
  }

  const handleLeaveClass = async () => {
    const agree = window.confirm("Вы уверены что хотите покинуть класс?");
    if (agree) {
      await axios.delete(`http://localhost:5000/api/courses/${classes.id}/leave`, {
        studentId: user.id
      })
      refreshCourses();
    }
  }

  const handleArchiveClass = async () => {
    const agree = window.confirm("Вы уверены что хотите архивировать класс?");
    if (agree) {
      await axios.patch(`http://localhost:5000/api/courses/${classes.id}/archive`)
      refreshCourses();
    }
  }

  const handleRemoveArchiveClass = async () => {
    const agree = window.confirm("Вы уверены что хотите разархивировать класс?");
    if (agree) {
      await axios.patch(`http://localhost:5000/api/courses/${classes.id}/removeArchive`)
      refreshCourses();
    }
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [dropdownRef, buttonRef])
  const handleBtnEditClass = async () => {
    if (!classTitle || !classDescription) {
      alert('Пожалуйста, заполните все поля.');
      return;
    }
    try {
      const response = await axios.patch(`http://localhost:5000/api/courses/${classes.id}/edit`, {
        title: classTitle,
        description: classDescription
      });
      if (response.status === 200) {
        alert('Класс успешно обновлен.');
        setisEditClassModalOpen(false);
        refreshCourses();
      }
    } catch (error) {
      console.error('Ошибка при обновлении класса:', error);
      alert('Не удалось обновить класс. Попробуйте еще раз.');
    }
  }
  const handleEditClass = () => {
    setisEditClassModalOpen(true);
    setIsDropdownOpen(false);
    setClassDescription(classes.description);
    setClassTitle(classes.title);
  }
  return (
    <>
      <div className="class-card">
        <div className="card-header">
          <Link to={`/classes/${classes.slug}`}><h2>{user.role === 'TEACHER' ? classes.title : classes.course.title}</h2></Link>
          <div className="avatar-circle" style={{
            backgroundColor: user.role === 'TEACHER' ? classes.teacher.profileImage ? "transparent" : classes.teacher.avatarColor : classes.course.teacher.profileImage ? "transparent" : classes.course.teacher.avatarColor,
            backgroundImage: user.role === 'TEACHER' ? classes.teacher.profileImage
              ? `url(http://localhost:5000${classes.teacher.profileImage})`
              : "none" : classes.course.teacher.profileImage
              ? `url(http://localhost:5000${classes.course.teacher.profileImage})`
              : "none",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat"
          }}>
            {user.role === 'TEACHER' ? !classes.teacher.profileImage && classes.teacher.nickname[0].toUpperCase() : !classes.course.teacher.profileImage && classes.course.teacher.nickname[0].toUpperCase()}
          </div>

        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <p>{user.role === 'TEACHER' ? classes.teacher.nickname : classes.course.teacher.nickname}</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', color: '#00897b' }}>
            <div ref={buttonRef} className='classes-card-three-dots' onClick={toggleDropdown}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" style={{ rotate: "90deg", color: '#cccccc' }} viewBox="0 0 448 512">
                <path d="M8 256a56 56 0 1 1 112 0A56 56 0 1 1 8 256zm160 0a56 56 0 1 1 112 0 56 56 0 1 1 -112 0zm216-56a56 56 0 1 1 0 112 56 56 0 1 1 0-112z" />
              </svg>
            </div>
            <div ref={dropdownRef} style={{ position: 'absolute', top: '93%', right: '240px', zIndex: 9999 }}>
              <ClassesDropdownSettings isOpen={isDropdownOpen} position={dropdownPosition} onEditClass={handleEditClass} onLeaveClass={handleLeaveClass} onArchiveClass={handleArchiveClass} onRemoveArchiveClass={handleRemoveArchiveClass} classes={classes} />
            </div>
          </div>
        </div>
      </div>
      <ClassesCreateClassModal isOpen={isEditClassModalOpen} onClose={() => setisEditClassModalOpen(false)} onDone={handleBtnEditClass}>
        <h2>Редактировать класс {classes ? classes.name : ''}</h2>
        <input type='text' placeholder='Название класса' value={classTitle} onChange={(e) => setClassTitle(e.target.value)} />
        <div className="comment-section input-with-hint">
          <textarea
            className="comment-input"
            placeholder="Описание класса"
            value={classDescription}
            onChange={(e) => setClassDescription(e.target.value)}
            style={{ padding: '14px 16px' }}
          />
        </div>
        <button onClick={handleBtnEditClass}>Редактировать</button>
      </ClassesCreateClassModal>
    </>
  );
}