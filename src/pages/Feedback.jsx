import React, { useState } from "react";
import './Feedback.css';
import axios from "axios";
import { Mail, User, MessageSquare, Send } from 'lucide-react';
function Feedback() {
    const [nickname, setNickname] = useState("");
    const [email, setEmail] = useState("");
    const [question, setQuestion] = useState("");
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const newQuestion = {
        nickname: nickname,
        email: email,
        question: question
    }
    const handleSendQuestion = async () => {
        if (!nickname || !email || !question) {
            alert("Заполните все поля");
            return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert("Введите email в виде example@example.com");
            return;
        }
        try {
            await axios.post('http://localhost:5000/api/feedback/addFeedback', newQuestion);
            alert("Успешно отправлено!");
            window.location.reload();
        }
        catch (err) {
            console.log(err);
        }
    }
    return (
        <div className="feedback-container">
            <div className="feedback-card">
                <div className="feedback-header">
                    <h2>Свяжитесь с нами</h2>
                    <p>Мы ответим на ваши вопросы в ближайшее время</p>
                </div>

                {success ? (
                    <div className="feedback-success">
                        <div className="success-icon">✓</div>
                        <h3>Сообщение отправлено!</h3>
                        <p>Спасибо за ваше обращение. Мы свяжемся с вами в ближайшее время.</p>
                        <button className="feedback-button" onClick={() => setSuccess(false)}>
                            Отправить еще сообщение
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSendQuestion} className="feedback-form">
                        {error && <div className="feedback-error">{error}</div>}

                        <div className="form-group">
                            <label htmlFor="nickname">Ваше имя</label>
                            <div className="input-wrapper">
                                <User size={18} className="input-icon" />
                                <input
                                    id="nickname"
                                    type="text"
                                    value={nickname}
                                    onChange={(e) => setNickname(e.target.value)}
                                    placeholder="Введите ваше имя"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Ваш email</label>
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
                            <label htmlFor="question">Ваше сообщение</label>
                            <div className="textarea-wrapper">
                                <MessageSquare size={18} className="textarea-icon" />
                                <textarea
                                    id="question"
                                    value={question}
                                    onChange={(e) => setQuestion(e.target.value)}
                                    placeholder="Введите ваше сообщение..."
                                    rows={6}
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" className={`feedback-button ${isLoading ? "loading" : ""}`} disabled={isLoading}>
                            {isLoading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                <>
                                    <Send size={18} />
                                    <span>Отправить сообщение</span>
                                </>
                            )}
                        </button>
                    </form>
                )}

                <div className="feedback-contact-info">
                    <div className="contact-item">
                        <Mail size={18} className="contact-icon" />
                        <span>vitgtk@belstu.by</span>
                    </div>
                    <div className="contact-item">
                        <MessageSquare size={18} className="contact-icon" />
                        <span>tg: @vitgtk_belstu</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Feedback;