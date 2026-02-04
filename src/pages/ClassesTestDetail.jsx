import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './ClassesTestDetail.css';
import { CheckCircle, Clock, FileText, User, AlertTriangle, Loader2, ArrowLeft } from "lucide-react"
import ClassesDropdownSettings from '../modals/ClassesDropdownSettings';
import ClassesCreateClassModal from '../modals/ClassesCreateClassModal';
export default function ClassesTestDetail() {
    const { courseSlug, testSlug } = useParams();
    const [test, setTest] = useState(null);
    const [course, setCourse] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [answers, setAnswers] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [alreadyAttempted, setAlreadyAttempted] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();
    const [submissions, setSubmissions] = useState([]);
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editDueDate, setEditDueDate] = useState("");

    const toggleDropdown = (e) => {
        e.preventDefault();
        if (!buttonRef.current) return;

        setIsDropdownOpen(prev => !prev);
    }
    useEffect(() => {
        const fetchTestAndCourse = async () => {
            try {
                const testRes = await axios.get(`http://localhost:5000/api/tests/${testSlug}`);
                setTest(testRes.data);
                const courseRes = await axios.get(`http://localhost:5000/api/courses/groups/id/${testRes.data.groupId}`);
                setCourse(courseRes.data);
                const submissionsRes = await axios.get(`http://localhost:5000/api/tests/${testRes.data.id}/submissions`);
                setSubmissions(submissionsRes.data);
                if (user && user.role === 'STUDENT') {
                    const attemptRes = await axios.get(`http://localhost:5000/api/tests/${testRes.data.id}/completed/${user.id}`);
                    setAlreadyAttempted(attemptRes.data.completed);
                }
            } catch (e) {
                console.log(e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTestAndCourse();
    }, [testSlug, user]);

    const handleOptionChange = (questionId, value) => {
        const qId = String(questionId)

        setAnswers((prev) => {
            const newAnswers = { ...prev }
            newAnswers[qId] = value
            return newAnswers
        })
    }
    const handleSubmit = async () => {
        if (!test) return;
        setIsSubmitting(true);
        try {
            const res = await axios.post(`http://localhost:5000/api/tests/${test.id}/submit`, {
                studentId: user.id,
                answers,
            });
            setResult(res.data);
        } catch (e) {
            alert('Ошибка при отправке теста');
        } finally {
            setIsSubmitting(false);
        }
    };
    const handleEditTest = () => {
        setEditTitle(test.title);
        setEditDescription(test.description || "");
        setIsEditModalOpen(true);
    }
    const handleEditTestDueDate = () => {
        setEditDueDate(test.dueDate);
    }
    const handleEditTestSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.patch(`http://localhost:5000/api/tests/${test.id}/edit`, {
                title: editTitle,
                description: editDescription,
                dueDate: editDueDate
            });
            setTest(res.data.test);
            setIsEditModalOpen(false);
        } catch (err) {
            alert("Ошибка при обновлении теста");
        }
    }
    const handleDeleteTest = async () => {
        if (!window.confirm("Вы уверены, что хотите удалить тест? Это действие необратимо.")) return;
        try {
            await axios.delete(`http://localhost:5000/api/tests/${test.id}`);
            alert("Тест успешно удалён");
            navigate(-1);
        } catch (err) {
            alert("Ошибка при удалении теста");
        }
    }
    useEffect(() => {
        function handleClickOutside(event) {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                buttonRef.current &&
                !buttonRef.current.contains(event.target)
            ) {
                setIsDropdownOpen(false)
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [dropdownRef, buttonRef]);
    if (isLoading) {
        return (
            <div className="test-wrapper">
                <div className="test-loading">
                    <Loader2 className="test-loading__spinner" size={48} />
                    <p>Загрузка теста...</p>
                </div>
            </div>
        )
    }
    if (!test) {
        return (
            <div className="test-wrapper">

                <div className="test-error">
                    <AlertTriangle className="test-error__icon" size={48} />
                    <h2>Тест не найден</h2>
                    <p>Запрашиваемый тест не существует или был удален</p>
                    <button className="test-back-btn" onClick={() => navigate(-1)}>
                        Вернуться назад
                    </button>
                </div>
            </div>
        )
    }
    if (user.role === "STUDENT" && alreadyAttempted) {
        return (
            <div className="test-wrapper">
                <button
                    onClick={() => navigate(-1)}
                    className="back-to-last-page"
                    type="button"
                    aria-label="Вернуться на предыдущую страницу"
                >
                    <ArrowLeft className="back-icon" size={16} />
                    <span>Вернуться назад</span>
                </button>

                <div className="test-header">
                    <h1 className="test-header__title">{test.title}</h1>
                    <p className="test-header__description">{test.description || "Описание отсутствует"}</p>
                    {course && (
                        <div className="test-header__meta">
                            <div className="test-meta-item">
                                <User size={16} />
                                <span>{course.teacher?.nickname}</span>
                            </div>
                            <div className="test-meta-item">
                                <Clock size={16} />
                                <span>
                                    {new Date(test.createdAt).toLocaleString("ru-RU", {
                                        day: "2-digit",
                                        month: "long",
                                        year: "numeric",
                                    })}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
                {submissions[0].grade && (
                    <div className="submission-feedback">
                        <p><strong>Оценка:</strong> {submissions[0].grade}</p>
                        <p><strong>Комментарий:</strong> {submissions[0].comment || "Комментарий отсутствует"}</p>
                    </div>
                )}
                <div className="test-attempted">
                    <AlertTriangle size={24} />
                    <p>Вы уже проходили этот тест</p>
                    <button className="test-back-btn" onClick={() => navigate(-1)}>
                        Вернуться к курсу
                    </button>
                </div>
            </div>
        )
    }
    const answeredQuestionsCount = Object.keys(answers).length
    const totalQuestionsCount = test.questions?.length || 0

    return (
        <div className="test-wrapper">

            <div className="test-header">
                <h1 className="test-header__title">{test.title}</h1>
                <p className="test-header__description">{test.description || "Описание отсутствует"}</p>
                <div className="settings-menu">
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                        <div ref={buttonRef} className="menu-btn" onClick={toggleDropdown}>
                            <span className="dots"></span>
                        </div>
                        <div ref={dropdownRef} style={{ position: 'absolute', top: '100%', right: '220px', }}>
                            <ClassesDropdownSettings
                                isOpen={isDropdownOpen}
                                onEditTest={handleEditTest}
                                onDeleteTest={handleDeleteTest}
                                classes={course}
                            />
                        </div>
                    </div>
                </div>
                {course && (
                    <div className="test-header__meta">
                        <div className="test-meta-item">
                            <User size={16} />
                            <span>{course.teacher?.nickname}</span>
                        </div>
                        <div className="test-meta-item">
                            <Clock size={16} />
                            <span>
                                {new Date(test.createdAt).toLocaleString("ru-RU", {
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </span>
                        </div>
                        <div className="test-meta-item">
                            <FileText size={16} />
                            <span>{totalQuestionsCount} {totalQuestionsCount === 1 ? 'вопрос' : totalQuestionsCount === 2 || totalQuestionsCount === 3 || totalQuestionsCount === 4 ? 'вопроса' : 'вопросов'}</span>
                        </div>
                    </div>
                )}
            </div>
            {user.role === "TEACHER" ? (
                <div>
                    <div className="submissions-section" >
                        <h2 className="submissions-title">Решения <span className="submissions-count">({submissions.length})</span></h2>
                        <ul className="submissions-list">
                            {
                                submissions && submissions.map((submission) => (
                                    <li className="submission-item" key={submission.id}
                                        onClick={() => {
                                            navigate(`${submission.id}`);
                                        }}
                                    >
                                        <div className="submission-header">
                                            <strong>{submission.user.nickname}</strong>
                                            <span className="submission-span-date">
                                                {new Date(submission.createdAt).toLocaleString("ru-RU", {
                                                    day: "2-digit",
                                                    month: "long",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </span>
                                        </div>
                                        <div className="submission-footer">
                                            <span className={`submission-mark-badge ${submission.grade == null ? 'pending' : 'graded'}`}>
                                                {submission.grade == null ? 'Не оценено' : `Оценка: ${submission.grade}`}
                                            </span>
                                        </div>
                                    </li>
                                ))
                            }
                        </ul>
                    </div>
                </div>
            ) : (

                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleSubmit()
                    }}
                >
                    <div className="test-questions">
                        {test.questions &&
                            test.questions.map((q, idx) => (
                                <div key={q.id} className="test-question">
                                    <div className="test-question__number">{idx + 1}</div>
                                    <div className="test-question__content">
                                        <div className="test-question__text">{q.text}</div>
                                        <ul className="test-options">
                                            {q.options.map((opt, i) => {
                                                return (
                                                    <li key={i} className="test-option">
                                                        <label className="test-option__label">
                                                            <input
                                                                type="radio"
                                                                name={`question_${q.id}`}
                                                                value={opt.value}
                                                                checked={answers[q.id] === opt.value}
                                                                onChange={() => handleOptionChange(q.id, opt.value)}
                                                                className="test-option__input"
                                                            />
                                                            <span className="test-option__radio"></span>
                                                            <span className="test-option__text">{opt.value}</span>
                                                        </label>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                </div>
                            ))}
                    </div>

                    {user.role === "STUDENT" && !result && (
                        <button
                            className="test-submit-btn"
                            type="submit"
                            disabled={isSubmitting || answeredQuestionsCount < totalQuestionsCount}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="test-submit-btn__spinner" size={18} />
                                    Отправка...
                                </>
                            ) : answeredQuestionsCount < totalQuestionsCount ? (
                                "Ответьте на все вопросы"
                            ) : (
                                "Отправить ответы"
                            )}
                        </button>
                    )}
                </form>
            )}

            {result && (
                <div className="test-result">
                    <h2 className="test-result__title">
                        <CheckCircle size={24} className="test-result__icon" />
                        Тест сдан
                    </h2>
                    <div style={{ display: "flex", justifyContent: "center" }}>
                        <div className="test-score__details">
                            <div className="test-score__item">
                                <span className="test-score__label">Правильных ответов:</span>
                                <span className="test-score__value">
                                    {result.correctAnswers} из {test.questions.length}
                                </span>
                            </div>
                        </div>
                    </div>

                    <button className="test-back-btn" onClick={() => navigate(-1)}>
                        Вернуться к курсу
                    </button>
                </div>
            )}
            <ClassesCreateClassModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} onDone={handleEditTestSubmit}>
                <h2>Редактирование теста</h2>
                <input type='text' placeholder='Название теста' value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                <div className="comment-section input-with-hint" style={{ marginBottom: '0px' }}>
                    <textarea
                        className="comment-input"
                        placeholder="Описание класса"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        style={{ padding: '14px 16px' }}
                    />
                </div>
                <div className='input-with-hint'>
                    <span>Срок сдачи</span>
                    <input type='datetime-local' placeholder='Срок сдачи' value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} />
                </div>
                <button onClick={handleEditTestSubmit}>Редактировать</button>
            </ClassesCreateClassModal>
        </div>
    );
} 