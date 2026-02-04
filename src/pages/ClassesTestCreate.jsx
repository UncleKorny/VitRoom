import { useState, useEffect } from 'react';
import './ClassesTestCreate.css';
import ClassesQuestionModal from '../modals/ClassesQuestionModal';
import { Save, PlusCircle, Trash } from 'lucide-react';
import { useCourse } from '../context/CourseContext';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

export default function ClassesTestCreate() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [questions, setQuestions] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const { currentCourse, setCurrentCourse } = useCourse();
    const { courseSlug } = useParams();
    const navigate = useNavigate();
    const addQuestion = (question) => {
        setQuestions([...questions, { ...question, id: uuidv4() }]);
        setShowModal(false);
    };
    const handleSaveTest = async () => {
        if (!currentCourse) {
            alert('Курс не найден');
            return;
        }
        const formattedQuestions = questions.map(q => {
            const correctOption = q.options.find(opt => opt.isCorrect);
            return {
                text: q.text,
                type: 'single',
                correctAnswer: correctOption ? correctOption.value : '',
                options: q.options.map(opt => ({ value: opt.value }))
            };
        });
        try {
            const res = await axios.post(`http://localhost:5000/api/tests/create`, {
                title,
                description,
                groupId: currentCourse.id,
                questions: formattedQuestions
            });
            alert('Тест успешно создан!');
            navigate(`/classes/${courseSlug}`);
        } catch (e) {
            alert('Ошибка при создании теста');
        }
    }

    const handleDeleteQuestion = (q) => {
        setQuestions(questions.filter(question => question.id !== q.id));
    }

    const fetchCourse = async () => {
        const res = await axios.get(`http://localhost:5000/api/courses/group/${courseSlug}`);
        const data = await res.data;
        setCurrentCourse(data);
    }
    useEffect(() => {
        fetchCourse();
    }, []);
    return (
        <>
            <div className="test-create-container">
                <h2>Создание теста для класса "{currentCourse ? currentCourse.title : ''}"</h2>
                <input
                    className="test-title-input"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Название теста"
                />
                <textarea
                    className="test-description-input"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Описание теста"
                />
                {
                    questions.length > 0 ? (
                        <div className="questions-list">
                            {questions.map((q) => (
                                <div className="question-card" key={q.id}>
                                    <div className="question-text">
                                        {q.text}
                                    </div>
                                    <ul>
                                        {q.options.map((opt, i) => (
                                            <li key={i} className={opt.isCorrect ? 'option-correct' : ''}>
                                                {opt.value}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="question-actions">
                                        <button className="delete-question-btn" onClick={() => handleDeleteQuestion(q)}>
                                            <Trash className="icon" size={18} color="var(--text-secondary)"/>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-questions">
                            <div className="empty-icon"></div>
                            <p>Добавьте вопросы к вашему тесту</p>
                        </div>
                    )
                }
                <div className="test-actions">

                    <button className="add-question-btn" onClick={() => setShowModal(true)}>
                        <PlusCircle className="icon" size={18} />
                        Добавить вопрос
                    </button>
                    <button className="save-test-btn" onClick={handleSaveTest}>
                        <Save className="icon" size={18} />
                        Сохранить тест
                    </button>
                </div>
            </div >
            {showModal && (
                <ClassesQuestionModal
                    onSave={addQuestion}
                    onClose={() => setShowModal(false)}
                    isOpen={showModal}
                />
            )
            }
        </>
    );
}
