import { useEffect, useRef, useState } from 'react';
import './ClassesNavbar.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ClassesAvatarDropdown from '../modals/ClassesAvatarDropdown';
import { useCourse } from '../context/CourseContext';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function ClassesNavbar({ toggleSidebar, refreshCourses }) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [title, setTitle] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const { user, isLoading, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const buttonRef = useRef();
    const dropdownRef = useRef();
    const pathnames = location.pathname.split("/").filter((x) => x);
    const { currentCourse, currentAssignment } = useCourse();

    const toggleDropdown = async () => {
        setIsDropdownOpen(!isDropdownOpen);
    }

    const handleLeaveAccount = async () => {
        logout();
    }

    const handleOpenSettings = async () => {
        navigate('/classes/settings');
        setIsDropdownOpen(false);
    }
    const handleOpenAdminPanel = async () => {
        navigate('/admin/users');
    }
    const navigateBack = () => {
        navigate(-1);
    }
    
    const navigateForward = () => {
        navigate(1);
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
    if (isLoading) return (<div>Загрузка...</div>)
    return (
        <>
            <header className="classes-navbar">
                <button className="classes-menu-btn" onClick={toggleSidebar}><svg width="24" height="24" viewBox="0 0 24 24" focusable="false" className="NMm5M"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"></path></svg></button>
                <div style={{ display: 'flex', flexGrow: '1', alignItems: "center" }}>
                    <h1 className="classes-navbar-title"><Link to='/classes'>Класс</Link></h1>&nbsp;
                    <div className="navigation-buttons">
                        <button
                            onClick={navigateBack}
                            className="back-to-last-pages"
                            type="button"
                            aria-label="Вернуться на предыдущую страницу"
                        >
                            <ArrowLeft className="nav-icon" size={24} />
                        </button>
                        <button
                            onClick={navigateForward}
                            className="forward-to-last-pages"
                            type="button"
                            aria-label="Перейти на следующую страницу"
                        >
                            <ArrowRight className="nav-icon" size={24} />
                        </button>
                    </div>
                </div>
                <div className="classes-user-actions">
                    {user && (
                        <>
                            <div ref={buttonRef} className="classes-user-avatar" onClick={toggleDropdown} style={{
                                backgroundColor: user.profileImage ? "transparent" : user.avatarColor,
                                backgroundImage: user.profileImage
                                    ? `url(http://localhost:5000${user.profileImage})`
                                    : "none",
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                                backgroundRepeat: "no-repeat"
                            }}>
                                {!user.profileImage && user.nickname[0].toUpperCase()}
                            </div>
                            <div ref={dropdownRef}>
                                <ClassesAvatarDropdown isOpen={isDropdownOpen} onLeaveAccount={handleLeaveAccount} onOpenSettings={handleOpenSettings} onOpenAdminPanel={handleOpenAdminPanel} isClassesPage={true} isAdmin={user.isAdmin} />
                            </div>
                        </>
                    )}
                </div>
            </header>
        </>
    );
}
