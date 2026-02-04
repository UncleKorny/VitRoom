import React, { useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Save, ArrowLeft } from 'lucide-react';
function ResetPassword() {
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const location = useLocation();
    const navigate = useNavigate();
    const query = new URLSearchParams(location.search);
    const token = query.get('token');
    const email = query.get('email');
    const handlePasswordChange = (e) => {
        const password = e.target.value
        setNewPassword(password)
    }
    const handlePasswordReset = async (e) => {
        e.preventDefault();
        setError("")
        if (newPassword !== confirmPassword) {
            setError("Пароли не совпадают")
            return
        }

        if (newPassword.length < 8) {
            setError("Пароль должен быть не менее 8 символов.")
            return
        }

        if (!/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
            setError("Пароль должен содержать хотя бы одну букву и одну цифру.")
            return
        }
        setIsLoading(true)
        try {
            await axios.post('http://localhost:5000/api/users/change-password', { email, token, newPassword });
            alert('Пароль успешно изменен.');
            navigate('/signin');
        } catch (error) {
            setError("Ошибка при изменении пароля. Возможно, ссылка устарела или недействительна.")
            console.error("Ошибка сброса пароля:", error)
          } finally {
            setIsLoading(false)
          }
    };

    if (!token || !email) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <h2>Ошибка сброса пароля</h2>
                        <p>Недействительная или устаревшая ссылка для сброса пароля</p>
                    </div>
                    <div className="auth-form">
                        <div className="auth-error">
                            Ссылка для сброса пароля недействительна или устарела. Пожалуйста, запросите новую ссылку.
                        </div>
                        <Link to="/forgot-password" className="auth-button">
                            <span>Запросить новую ссылку</span>
                        </Link>
                    </div>
                </div>
            </div>
        )
    }
    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h2>Создание нового пароля</h2>
                    <p>Придумайте новый надежный пароль для вашего аккаунта</p>
                </div>

                <form onSubmit={handlePasswordReset} className="auth-form">
                    {error && <div className="auth-error">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="newPassword">Новый пароль</label>
                        <div className="input-wrapper">
                            <input
                                id="newPassword"
                                type={showPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={handlePasswordChange}
                                placeholder="Введите новый пароль"
                                required
                                autoComplete="new-password"
                            />
                            <Lock size={18} className="input-icon" />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                tabIndex="-1"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Подтверждение пароля</label>
                        <div className="input-wrapper">
                            <input
                                id="confirmPassword"
                                type={showPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Повторите новый пароль"
                                required
                            />
                            <Lock size={18} className="input-icon" />
                        </div>
                    </div>

                    <button type="submit" className={`auth-button ${isLoading ? "loading" : ""}`} disabled={isLoading}>
                        {isLoading ? (
                            <span className="loading-spinner"></span>
                        ) : (
                            <>
                                <Save size={18} />
                                <span>Сохранить новый пароль</span>
                            </>
                        )}
                    </button>

                    <Link to="/signin" className="back-to-login">
                        <ArrowLeft size={16} />
                        <span>Вернуться к входу</span>
                    </Link>
                </form>
            </div>
        </div>
    );
}

export default ResetPassword; 