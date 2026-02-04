import React, { useEffect, useState } from "react";
import './SignIn.css';
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, UserPlus, User } from 'lucide-react';
function SignUp() {
    const [nickname, setNickname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState("")
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const error = urlParams.get('error');
        if (error === 'blocked') {
            alert("Вход  невозможен, т.к. ваш аккаунт был подвержен блокировке.");
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);
    const handleLogin = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError("Пароли не совпадают")
            return
          }
        const formData = {
            nickname,
            email,
            password
        }
        navigate('/signup-role', { state: { ...formData, fromSignUp: true } });
    };
    const handleGoogleSignIn = async () => {
        window.location.replace('http://localhost:5000/api/users/google');
    };
    return (
        <div className="auth-container" style={{ marginTop: "40px" }}>
            <div className="auth-card">
                <div className="auth-header">
                    <h2>Регистрация</h2>
                    <p>Создайте аккаунт, чтобы начать обучение</p>
                </div>

                <form onSubmit={handleLogin} className="auth-form">
                    {error && <div className="auth-error">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="nickname">ФИО</label>
                        <div className="input-wrapper">
                            <User size={18} className="input-icon" />
                            <input
                                id="nickname"
                                type="text"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                                placeholder="Введите ваше полное имя"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <div className="input-wrapper">
                            <Mail size={18} className="input-icon" />
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Введите ваш email"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Пароль</label>
                        <div className="input-wrapper">
                            <Lock size={18} className="input-icon" />
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Создайте пароль"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="confirmPassword">Подтверждение пароля</label>
                        <div className="input-wrapper">
                            <Lock size={18} className="input-icon" />
                            <input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Повторите пароль"
                                required
                            />
                        </div>
                    </div>

                    <div className="terms-checkbox">
                        <input type="checkbox" id="terms" required />
                        <label htmlFor="terms">
                            Я согласен с <Link to="/terms" className="terms-link">условиями использования</Link> и{" "}
                            <Link to="/privacy" className="terms-link">политикой конфиденциальности</Link>
                        </label>
                    </div>

                    <button type="submit" className={`auth-button ${isLoading ? "loading" : ""}`} disabled={isLoading}>
                        {isLoading ? (
                            <span className="loading-spinner"></span>
                        ) : (
                            <>
                                <UserPlus size={18} />
                                <span>Зарегистрироваться</span>
                            </>
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        Уже есть аккаунт?{" "}
                        <Link to="/signin" className="signup-link">
                            Войти
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
export default SignUp;