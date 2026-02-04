import { useNavigate, useParams } from 'react-router-dom';
import { User, Clock, Send, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { useState, useEffect } from 'react';
const RatingCircles = ({ value, onChange }) => {
    const ratings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

    return (
        <div>
            <span className="rating-label">Оценка работы:</span>
            <div className="rating-circles" style={{ gap: '16px' }}>
                {ratings.map((rating) => (
                    <div
                        key={rating}
                        className={`rating-circle ${Number.parseInt(value) === rating ? "selected" : ""}`}
                        onClick={() => {
                            onChange(rating.toString());

                        }}
                    >
                        {rating}
                    </div>
                ))}
            </div>
        </div>
    )
}
export default function ClassesTestSubmissionDetail() {
    const { testId, submissionId } = useParams();
    const [submission, setSubmission] = useState(null);
    const [grade, setGrade] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleBtnAssessSubmission = async (grade, feedback) => {
        if (grade === null) {
            return alert("Выберите оценку");
        }
        try {
            await axios.patch(`http://localhost:5000/api/tests/submissions/${submissionId}/assess`, {
                grade: parseInt(grade),
                feedback,
            });
            fetchSubmission();
            alert("Учащийся успешно оценён");
            navigate(-1);
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        fetchSubmission();
    }, [testId, submissionId]);
    const fetchSubmission = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/tests/${testId}/submissions/${submissionId}`);
            setSubmission(response.data);
            console.log(response.data);
            setGrade(response.data.grade || null);
            setFeedback(response.data.comment || '');
            setIsLoading(false);
        } catch (error) {
            setError(error);
        }
    }
    return (
        <div className="test-wrapper">
            {
                !isLoading ? (
                    <>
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
                            <h1 style={{ marginTop: '0px' }}>Решение теста</h1>
                            <div className="test-header__meta">
                                <div className="test-meta-item">
                                    <User size={16} />
                                    <span>{submission.user.nickname}</span>

                                </div>
                                <div className="test-meta-item">
                                    <Clock size={16} />
                                    <span>{new Date(submission.createdAt).toLocaleString("ru-RU", {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}</span>
                                </div>
                            </div>
                        </div>
                        <div className="test-create-container">
                            <div className="questions-list" style={{ marginTop: '0px' }}>
                                {submission.test.questions.map((question) => {
                                    const studentAnswerObj = submission.answers.find(a => a.questionId === question.id);
                                    const studentAnswer = studentAnswerObj?.answer;
                                    return (
                                        <div className="question-card" key={question.id}>
                                            <div className="question-text">{question.text}</div>
                                            <ul>
                                                {question.options.map((opt, i) => {
                                                    const isCorrect = opt.value === question.correctAnswer;
                                                    const isSelected = opt.value === studentAnswer;

                                                    let className = '';
                                                    if (isCorrect) className = 'option-correct';
                                                    else if (isSelected && !isCorrect) className = 'option-incorrect';

                                                    return (
                                                        <li key={i} className={className}>
                                                            {opt.value}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    );
                                })}
                                <div style={{ color: '#666', fontSize: '14px', marginBottom: '10px' }}>
                                    *Красный цвет означает что студент выбрал неправильный ответ. Если красного цвета нет, то студент выбрал правильный ответ.
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', flexDirection: 'column', gap: '10px' }}>
                                <div className="grade-section" style={{ width: '100%', maxWidth: '500px' }}>
                                    <RatingCircles value={grade} onChange={setGrade} />
                                    <div className="comment-section input-with-hint">
                                        <textarea
                                            className="comment-input"
                                            placeholder="Комментарий к решению"
                                            value={feedback}
                                            onChange={(e) => setFeedback(e.target.value)}
                                            style={{ padding: '14px 16px' }}
                                        />
                                        <span>Напишите развернутый отзыв о работе</span>
                                    </div>
                                </div>
                                <button
                                    className="test-submission-submit-button"
                                    onClick={() => {
                                        handleBtnAssessSubmission(grade, feedback);
                                    }}
                                >
                                    <Send size={18} className="submit-icon" />
                                    Отправить учащемуся
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="test-header">
                        <h1>Решение теста</h1>
                    </div>
                )
            }
        </div>
    );
}
