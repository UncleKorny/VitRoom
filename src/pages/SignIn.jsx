import React, { useState } from "react";
import './SignIn.css';
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, LogIn } from 'lucide-react';
axios.defaults.withCredentials = true;
function SignIn() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth();
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post('http://localhost:5000/api/users/signin', {
                email,
                password,
            }, { withCredentials: true });
            login(data);
            window.location.replace('http://localhost:3000/');
        } catch (err) {
            if (err.response) {
                const { status, data } = err.response;
                if (status === 403) {
                    if (data.message === 'Пользователь заблокирован') {
                        setError("Вход  невозможен, т.к. ваш аккаунт был подвержен блокировке.");
                    }
                }
                else if (status === 401) {
                    setError("Неверный email или пароль");
                }
                else if (status === 404) {
                    setError("Пользователь не найден");
                }
            }
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h2>Авторизация</h2>
                    <p>Войдите в свой аккаунт, чтобы продолжить</p>
                </div>

                <form onSubmit={handleLogin} className="auth-form">
                    {error && <div className="auth-error">{error}</div>}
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
                        <div className="label-row">
                            <label htmlFor="password">Пароль</label>
                            <Link to="/forgot-password" className="forgot-link">
                                Забыли пароль?
                            </Link>
                        </div>
                        <div className="input-wrapper">
                            <Lock size={18} className="input-icon" />
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Введите ваш пароль"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className={`auth-button ${isLoading ? 'loading' : ''}`}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <span className="loading-spinner"></span>
                        ) : (
                            <>
                                <LogIn size={18} />
                                <span>Войти</span>
                            </>
                        )}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        Нет аккаунта?{" "}
                        <Link to="/signup" className="signup-link">
                            Зарегистрироваться
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
export default SignIn;