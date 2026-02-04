import React, { useEffect, useRef, useState } from 'react';
import ClassCard from '../components/ClassCard';
import './ClassesPage.css';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ClassesCreateClassModal from '../modals/ClassesCreateClassModal';
import ClassesDropdown from '../modals/ClassesDropdown';
import { useCourse } from '../context/CourseContext';

export default function ClassesPage({ classes = [], refreshCourses, isGroup }) {
    const [loading, setLoading] = useState(false);
    const buttonRef = useRef(null)
    const dropdownRef = useRef(null)
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [joinError, setJoinError] = useState('');
    const { user } = useAuth();
    const { setCurrentCourse, setCurrentAssignment } = useCourse();
    const [classDescription, setClassDescription] = useState();
    const [classTitle, setClassTitle] = useState();
    const [isEditClassModalOpen, setisEditClassModalOpen] = useState(false);
    const activeClasses = isGroup ? classes ? classes.filter(cls => !cls.course.isArchived) : [] : classes ? classes.filter(cls => !cls.isArchived) : [];
    const toggleDropdown = () => {
        if (user.role === 'TEACHER') {
            setIsCreateModalOpen(true);
        } else {
            setIsJoinModalOpen(true);
        }
    }
    const handleCreateClass = () => {
        setIsDropdownOpen(false);
        setIsCreateModalOpen(true);
    }
    const handleBtnCreateClass = async () => {
        try {
            const teacherId = user.id;
            const response = await axios.post('http://localhost:5000/api/courses/addCourse', {
                title, teacherId
            });

            setIsCreateModalOpen(false);
            setTitle('');
            refreshCourses();
        } catch (error) {
            console.error('Ошибка при создании курса:', error);
        }
    }

    const handleJoinClass = () => {
        setIsDropdownOpen(false);
        setIsJoinModalOpen(true);
    }

    const handleBtnJoinClass = async () => {
        setJoinError('');
        if (!joinCode) return setJoinError('Введите код класса');
        const userId = user?.id;
        try {
            await axios.post('http://localhost:5000/api/courses/joinCourse', {
                inviteCode: joinCode,
                userId,
            });

            setIsJoinModalOpen(false);
            refreshCourses();
        } catch (error) {
            console.error('Ошибка:', error);
            if (error.response?.data?.message) {
                setJoinError(error.response.data.message);
            } else {
                setJoinError('Что-то пошло не так');
            }
        }
    };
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
    useEffect(() => {
        setCurrentCourse(null);
        setCurrentAssignment(null);
    }, [])
    return (
        <>
            <div className="page-layout">
                <main className="main-content">
                    {loading ? (
                        <p>Загрузка...</p>
                    ) : (
                        <div className="classes-grid">
                            {activeClasses.map((cls) => (
                                <ClassCard
                                    key={cls.id}
                                    id={cls.id}
                                    classes={cls}
                                    refreshCourses={refreshCourses}
                                />
                            ))}
                        </div>
                    )}
                </main>
            </div>
            <div className='classes-btn-dropdown'>
                <div style={{ position: "relative" }}>
                    <button ref={buttonRef} className="classes-add-btn" onClick={toggleDropdown}>
                        <svg focusable="false" width="60" height="60" viewBox="0 0 24 24" className="NMm5M" fill="#00897b">
                            <path d="M20 13h-7v7h-2v-7H4v-2h7V4h2v7h7v2z"></path>
                        </svg>
                    </button>
                </div>
            </div>
            <ClassesCreateClassModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} onDone={handleBtnCreateClass}>
                <h2>Создать новый класс</h2>
                <input type="text" placeholder="Название класса" value={title} onChange={(e) => setTitle(e.target.value)} />
                <button onClick={handleBtnCreateClass}>Создать</button>
            </ClassesCreateClassModal>
            <ClassesCreateClassModal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} onDone={handleBtnJoinClass}>
                <h2>Присоединиться к классу</h2>
                <div className="input-with-hint">
                    <input type="text" placeholder="Код класса" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
                    <span>*Код класса вы можете узнать у преподавателя</span>
                </div>
                <button onClick={handleBtnJoinClass}>Присоединиться</button>
            </ClassesCreateClassModal>

        </>
    );
}
