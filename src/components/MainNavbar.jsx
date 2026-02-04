import React, { useEffect, useRef, useState } from 'react';
import logo from '../assets/logo.png';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ClassesAvatarDropdown from '../modals/ClassesAvatarDropdown';
function MainNavbar() {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const buttonRef = useRef();
    const dropdownRef = useRef();
    const navigate = useNavigate();
    const toggleDropdown = async () => {
        setIsDropdownOpen(!isDropdownOpen);
    }
    const handleLeaveAccount = async () => {
        logout();
    }
    const handleOpenAdminPanel = async () => {
        navigate('/admin/users');
    }
    const handleOpenClasses = async () => {
        navigate('/classes');
        setIsDropdownOpen(false);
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
    }, [dropdownRef, buttonRef]);
    return (
        <header className="main-navbar">
            <div className="navbar-logo">
                <Link to='/'>
                    <img src={logo} alt="Логотип" style={{ width: '40px', height: '40px', marginRight: '10px' }} />
                </Link>
                <h1><Link to='/'>ВитРум</Link></h1>
            </div>
            {
                user ? (
                    <div style={{ display: "flex" }}>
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
                                    <ClassesAvatarDropdown isOpen={isDropdownOpen} onLeaveAccount={handleLeaveAccount} onOpenClasses={handleOpenClasses} onOpenAdminPanel={handleOpenAdminPanel} isAdmin={user.isAdmin} />
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    <nav>
                        <Link to="/about">О нас</Link>
                        <Link to="/signin">Войти</Link>
                        <Link to="/signup" className="main-btn-primary">Регистрация</Link>
                    </nav>
                )
            }
        </header>
    );
}

export default MainNavbar;