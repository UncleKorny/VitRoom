import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

function Sidebar() {
    const [isSubmenuOpen, setIsSubmenuOpen] = useState(false);
    const location = useLocation();

    const toggleSubmenu = (e) => {
        e.stopPropagation();
        setIsSubmenuOpen(!isSubmenuOpen);
    };

    const isActive = (path) => location.pathname === path;

    return (
        <aside className="sidebar">
            <ul>
                <li className={isActive('/admin/users') ? 'active' : ''}>
                    <Link to="/admin/users">Пользователи</Link>
                </li>
                <li className={isActive('/admin/courses') ? 'active' : ''}>
                    <Link to="/admin/courses">Курсы</Link>
                </li>
                <li className={isActive('/admin/feedback') ? 'active' : ''}>
                    <Link to="/admin/feedback">Сообщения</Link>
                </li>
                <li
                    className={`parent-list ${isSubmenuOpen ? 'open' : ''}`}
                    onClick={toggleSubmenu}
                >
                    Управление блокировками
                    <ul
                        className={`submenu-list ${isSubmenuOpen ? 'open' : ''}`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <li className={isActive('/admin/blockusers') ? 'active' : ''}>
                            <Link to="/admin/blockusers">Заблокированные пользователи</Link>
                        </li>
                        <li className={isActive('/admin/blockcourses') ? 'active' : ''}>
                            <Link to="/admin/blockcourses">Заблокированные курсы</Link>
                        </li>
                    </ul>
                </li>
                <li className={isActive('/admin/settings') ? 'active' : ''}>
                    <Link to="/admin/settings">Настройки</Link>
                </li>
            </ul>
        </aside>
    );
}

export default Sidebar;
