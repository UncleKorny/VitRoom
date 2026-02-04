import { useAuth } from "../context/AuthContext";
import "./ClassesDropdown.css"

export default function ClassesAvatarDropdown({ isOpen, onLeaveAccount, onOpenSettings, onOpenClasses, onOpenAdminPanel, isAdmin, isClassesPage }) {

    const { user } = useAuth();
    if (!isOpen) return null

    return (

        user && (
            <div className="dropdown-avatar-menu" style={isAdmin ? { right: '35px', bottom: '-240px' } : {}}>
                <div className="dropdown-avatar-labels">
                    <div className="avatar-circle" style={{
                        backgroundColor: user.profileImage ? "transparent" : user.avatarColor,
                        backgroundImage: user.profileImage
                          ? `url(http://localhost:5000${user.profileImage})`
                          : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",  
                        backgroundRepeat: "no-repeat",
                    }}>
                        {!user.profileImage && user.nickname[0].toUpperCase()}
                    </div>
                    <div className="dropdown-avatar-labels-label-nickname">
                        {user && user.nickname}
                    </div>
                    <div className="dropdown-avatar-labels-label-role">
                        {user && user.role == "STUDENT" ? "Студент" : "Преподаватель"}{user && user.isAdmin && " / Администратор"}
                    </div>
                </div>
                {isClassesPage ? (
                    <button className="dropdown-avatar-option" onClick={onOpenSettings}>
                        Настройки
                    </button>
                ) : (
                    <button className="dropdown-avatar-option" onClick={onOpenClasses}>
                        Перейти к классам
                    </button>
                )}
                {isAdmin && (
                    <button className="dropdown-avatar-option" onClick={onOpenAdminPanel}>
                        Админ панель
                    </button>
                )}
                <button className="dropdown-avatar-option" onClick={onLeaveAccount}>
                    Выйти из аккаунта
                </button>
            </div>
        )
    )
}