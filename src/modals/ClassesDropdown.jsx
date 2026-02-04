import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext"
import { useCourse } from "../context/CourseContext";
import "./ClassesDropdown.css"

export default function ClassesDropdown({ isOpen, onCreateClass, onJoinClass, onEditCourse, onArchiveCourse, onEditAssignment, onDeleteAssignment }) {
  const { user } = useAuth();
  const { currentCourse } = useCourse();
  const location = useLocation();
  const pathname = location.pathname;
  const isClassDetailPage = pathname.startsWith("/classes/") && pathname !== "/classes";
  if (!isOpen) return null
  
  return (
    <div className={`dropdown-menu ${isClassDetailPage ? 'dropdown-menu-slug' : ''}`}>
      {
        user && user.role == "STUDENT" ? (
          <button className="dropdown-option" onClick={onJoinClass}>
            Присоединиться
          </button>
        ) : (
          (
            onEditCourse ? (
              <>
                <button className="dropdown-option" onClick={onEditCourse}>
                  Редактировать класс
                </button>
                <button className="dropdown-option" onClick={onArchiveCourse}>
                  Архивировать класс
                </button>
              </>
            ) : onEditAssignment ? (
              <>
                <button className="dropdown-option" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onEditAssignment(); }}>
                  Редактировать задание
                </button>
                <button className="dropdown-option" onClick={onDeleteAssignment}>
                  Удалить задание
                </button>
              </>
            ) : (
              <button className="dropdown-option" onClick={onCreateClass}>
                Создать класс
              </button>
            )
          )
        )
      }
    </div>
  )
}