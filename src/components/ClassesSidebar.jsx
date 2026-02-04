import React, { useState } from 'react';
import './ClassesSidebar.css';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ClassesSidebar({ courses = [], isOpen, isGroup }) {
    const {user} = useAuth();
    const [isCoursesOpen, setIsCoursesOpen] = useState(true);
    const activeClasses = isGroup ? courses ? courses.filter(cls => !cls.course.isArchived) : [] : courses ? courses.filter(cls => !cls.isArchived) : [];
    const toggleCourses = () => {
        setIsCoursesOpen((prev) => !prev);
    };
    return (
        <aside className={`classes-sidebar ${isOpen ? 'open' : 'closed'}`}>
            <ul>
                <Link to='/classes'><li>Главная страница</li></Link>

                <li onClick={toggleCourses} className="collapsible-title">
                    <svg focusable="false" width="24" height="24" viewBox="0 0 24 24" className={`arrow-icon ${isCoursesOpen ? 'open' : ''}`}><path d="M10 17l5-5-5-5v10z"></path></svg>
                    Список курсов
                </li>

                {isCoursesOpen && Array.isArray(activeClasses) && activeClasses.length > 0 && (
                    activeClasses.map((course) => {
                        const isTeacher = user.role === 'TEACHER';
                        const teacher = isTeacher ? course.teacher : course.course.teacher;
                        const courseTitle = isTeacher ? course.title : course.course.title;
                        const profileImage = teacher.profileImage;
                        const avatarColor = teacher.avatarColor;
                        const nickname = teacher.nickname;
                        const avatarBgColor = profileImage ? "transparent" : avatarColor;
                        const avatarBgImage = profileImage ? `url(http://localhost:5000${profileImage})` : "none";
                        const avatarLetter = !profileImage && nickname ? nickname[0].toUpperCase() : null;
                        return (
                            <Link to={`/classes/${course.slug}`} key={course.id}>
                                <li>
                                    <div className="classes-avatar" style={{
                                        backgroundColor: avatarBgColor,
                                        backgroundImage: avatarBgImage,
                                        backgroundSize: "cover",
                                        backgroundPosition: "center",  
                                        backgroundRepeat: "no-repeat"
                                    }}>
                                        {avatarLetter}
                                    </div>
                                    <span>{courseTitle}</span>
                                </li>
                            </Link>
                        );
                    })
                )}

                {user && user.role === "TEACHER" && (<Link to='/classes/archived'><li>Архив курсов</li></Link>)}
                <Link to='/classes/settings'><li>Настройки</li></Link>
            </ul>
        </aside>
    );
}
