import axios from "axios";
import { Navigate, useLocation } from "react-router-dom";
import { BookOpen, GraduationCap, ArrowRight } from 'lucide-react';
import { useState } from "react";
export default function SelectRoleSignUp() {
    const [selectedRole, setSelectedRole] = useState(null);
    const location = useLocation();
    const formData = location.state;
    const fromSignUp = formData?.fromSignUp;
    if (!fromSignUp) {
        return <Navigate to='/' replace />;
    }
    const handleRoleSelect = async (role) => {
        try {
            const response = await axios.post("http://localhost:5000/api/users/signup", {
                nickname: formData?.nickname,
                email: formData?.email,
                password: formData?.password,
                role: role
            });
            if (response.status === 201) {
                alert('Регистрация успешна!');
                window.location.replace('http://localhost:3000/signin');
            }
        } catch (error) {
            if (error.response && error.response.data) {
                console.log(error.response.data.message || "Ошибка регистрации.");
            } else {
                console.log("Ошибка подключения к серверу.");
            }
        }
    };

    return (
        <div className="role-selection-container">
            <div className="role-selection-header">
                <h1>Выберите вашу роль</h1>
                <p>Выберите роль, которая соответствует вашим целям на платформе</p>
            </div>

            <div className="role-cards">
                <div
                    className={`role-card ${selectedRole === 'teacher' ? 'selected' : ''}`}
                    onClick={() => handleRoleSelect('teacher')}
                >
                    <div className="role-icon teacher-icon">
                        <BookOpen size={32} />
                    </div>
                    <h2>Преподаватель</h2>
                    <p>Создавайте и управляйте курсами, проверяйте задания студентов и отслеживайте их прогресс.</p>
                    <ul className="role-features">
                        <li>Создание собственных курсов</li>
                        <li>Управление учебными материалами</li>
                        <li>Проверка заданий студентов</li>
                        <li>Аналитика успеваемости</li>
                    </ul>
                    <button className="role-select-button">
                        <span>Выбрать</span>
                        <ArrowRight size={16} />
                    </button>
                </div>

                <div
                    className={`role-card ${selectedRole === 'student' ? 'selected' : ''}`}
                    onClick={() => handleRoleSelect('student')}
                >
                    <div className="role-icon student-icon">
                        <GraduationCap size={32} />
                    </div>
                    <h2>Студент</h2>
                    <p>Присоединяйтесь к курсам, выполняйте задания и отслеживайте свой прогресс в обучении.</p>
                    <ul className="role-features">
                        <li>Доступ к учебным материалам</li>
                        <li>Выполнение заданий</li>
                        <li>Общение с преподавателями</li>
                        <li>Отслеживание прогресса</li>
                    </ul>
                    <button className="role-select-button">
                        <span>Выбрать</span>
                        <ArrowRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}