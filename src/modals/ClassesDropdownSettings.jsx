import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./ClassesDropdown.css"

export default function ClassesDropdownSettings({ 
    isOpen, 
    position, 
    onLeaveClass, 
    onArchiveClass, 
    onEditClass, 
    onRemoveArchiveClass, 
    classes, 
    isGroup,
    onDeleteGroup, 
    onEditGroup,
    onEditTest,
    onDeleteTest,
    onEditPost,
    onDeletePost

}) {

    const { user } = useAuth();
    const location = useLocation();
    const pathname = location.pathname;
    const isClassDetailPage = pathname.startsWith("/classes/") && pathname !== "/classes" && pathname !== '/classes/archived';
    if (!isOpen) return null;
    return (
        <div className={`dropdown-settings-menu ${isClassDetailPage ? 'archived' : ''}`} >
            {
                user && user.role == "STUDENT" ? (
                    <button className="dropdown-settings-option" onClick={onLeaveClass}>
                        Покинуть класс
                    </button>
                ) : classes.isArchived ? (
                    <button className="dropdown-settings-option" onClick={onRemoveArchiveClass}>
                        Разархивировать класс
                    </button>
                ) : isGroup ? 
                (
                    <>
                        <button className="dropdown-settings-option" onClick={onEditGroup}>
                            Редактировать группу
                        </button>
                        <button className="dropdown-settings-option" onClick={onDeleteGroup}>
                            Удалить группу
                        </button>
                    </>
                ) : onEditTest ? (
                    <>
                        <button className="dropdown-settings-option" onClick={onEditTest}>
                            Редактировать тест
                        </button>
                        <button className="dropdown-settings-option" onClick={onDeleteTest}>
                            Удалить тест
                        </button>
                    </>
                ): onEditPost ? (
                    <>
                        <button className="dropdown-settings-option" onClick={onEditPost}>
                            Редактировать пост
                        </button>
                        <button className="dropdown-settings-option" onClick={onDeletePost}>
                            Удалить пост
                        </button>
                    </>
                ) : (
                    <>
                        <button className="dropdown-settings-option" onClick={onEditClass}>
                            Редактировать класс
                        </button>
                        <button className="dropdown-settings-option" onClick={onArchiveClass}>
                            Архивировать класс
                        </button>
                    </>
                )
            }
        </div>
    )
}