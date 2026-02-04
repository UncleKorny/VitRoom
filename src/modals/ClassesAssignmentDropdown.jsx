import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./ClassesDropdown.css"

export default function ClassesAssignmentDropdown({ isOpen, classes, onAddAssignment, onAddTest, onAddGroup, onAddPost }) {

    const { user } = useAuth();
    if (!isOpen) return null
    return (
        <div className={`dropdown-settings-menu`} style={{ width: '220px', transformOrigin: "top" }} >
            <button className="dropdown-settings-option" onClick={onAddAssignment}>
                Добавить задание
            </button>
            <button className="dropdown-settings-option" onClick={onAddTest}>
                Добавить тест
            </button>
            <button className="dropdown-settings-option" onClick={onAddPost}>
                Добавить информацию
            </button>
        </div>
    )
}