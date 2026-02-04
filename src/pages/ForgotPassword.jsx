import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Send } from 'lucide-react';
function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState("")
    const handlePasswordResetRequest = async (e) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")
        try {
            await axios.post("http://localhost:5000/api/users/forgot-password", { email })
            setSuccess(true)
        } catch (error) {
            if (error.response.status === 404) setError("Пользователь не найден.")
            else setError("Ошибка при отправке запроса. Пожалуйста, проверьте email и попробуйте еще раз.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h2>Восстановление пароля</h2>
                    <p>Введите email, указанный при регистрации</p>
                </div>

                {success ? (
                    <div className="password-reset-success">
                        <div className="success-icon">✓</div>
                        <h3>Проверьте вашу почту</h3>
                        <p>
                            Ссылка для сброса пароля отправлена на адрес <strong>{email}</strong>. Перейдите по ссылке в письме для
                            создания нового пароля.
                        </p>
                        <p className="email-note">
                            Не получили письмо? Проверьте папку "Спам" или{" "}
                            <button className="text-button" onClick={handlePasswordResetRequest} disabled={isLoading}>
                                отправьте запрос повторно
                            </button>
                            .
                        </p>
                        <Link to="/signin" className="back-to-login">
                            <ArrowLeft size={16} />
                            <span>Вернуться к входу</span>
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handlePasswordResetRequest} className="auth-form">
                        {error && <div className="auth-error">{error}</div>}

                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <div className="input-wrapper">
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Введите ваш email"
                                    required
                                />
                                <Mail size={18} className="input-icon" />
                            </div>
                        </div>

                        <button type="submit" className={`auth-button ${isLoading ? "loading" : ""}`} disabled={isLoading}>
                            {isLoading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                <>
                                    <Send size={18} />
                                    <span>Отправить ссылку</span>
                                </>
                            )}
                        </button>

                        <Link to="/signin" className="back-to-login">
                            <ArrowLeft size={16} />
                            <span>Вернуться к входу</span>
                        </Link>
                    </form>
                )}
            </div>
        </div>
    );
}

export default ForgotPassword; 