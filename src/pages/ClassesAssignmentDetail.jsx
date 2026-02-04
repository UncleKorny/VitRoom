import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom"
import ClassesDropdown from "../modals/ClassesDropdown";
import { Send, ArrowLeft } from "lucide-react"
import './ClassesAssignmentDetail.css';
import FileAttachment from "../helpers/FileAttachmentDisplay";
import { useCourse } from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import ClassesCreateClassModal from "../modals/ClassesCreateClassModal";
import Loader from "../components/Loader";

const RatingCircles = ({ value, onChange }) => {
    const ratings = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

    return (
        <div>
            <span className="rating-label">Оценка работы:</span>
            <div className="rating-circles">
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

export default function ClassesAssignmentDetail() {
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const { courseSlug, assignmentSlug } = useParams();
    const [assignment, setAssignment] = useState();
    const [course, setCourse] = useState();
    const [submissions, setSubmissions] = useState();
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [grade, setGrade] = useState('');
    const [feedback, setFeedback] = useState('');
    const navigate = useNavigate();
    const { user } = useAuth();
    const { setCurrentCourse, setCurrentAssignment } = useCourse();
    const [studentFiles, setStudentFiles] = useState([]);
    const [newFiles, setNewFiles] = useState([]);
    const [isResubmitting, setIsResubmitting] = useState(false);
    const existingSubmission = submissions && submissions.filter(sub => sub.studentId === user.id);
    const [isEditAssignmentModalOpen, setisEditAssignmentModalOpen] = useState(false);
    const [assignmentTitle, setassignmentTitle] = useState('');
    const [assignmentDescription, setassignmentDescription] = useState('');
    const [assignmentDueDate, setassignmentDueDate] = useState('');
    const [assignmentFiles, setAssignmentFiles] = useState([]);


    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen)
    }

    const handleEditAssigment = () => {
        setisEditAssignmentModalOpen(true);
        setassignmentTitle(assignment.title);
        setassignmentDescription(assignment.description);
        setassignmentDueDate(assignment.dueDate);
        setAssignmentFiles(assignment.files);
    }
    const handleBtnEditAssignment = async () => {
        try {
            const formData = new FormData();
            formData.append('title', assignmentTitle);
            formData.append('description', assignmentDescription);
            formData.append('dueDate', assignmentDueDate || '');
            formData.append('courseId', course.id.toString());
            assignmentFiles.forEach(file => {
                formData.append('files', file);
            });
            const response = await axios.patch(`http://localhost:5000/api/assignments/${assignment.id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            if (response.data.success) {
                alert('Задание успешно обновлено');
                setisEditAssignmentModalOpen(false);
                setassignmentTitle('');
                setassignmentDescription('');
                setassignmentDueDate('');
                setAssignmentFiles([]);
                fetchDataAndCourse();
            } else {
                alert('Ошибка при обновлении задания');
            }
        } catch (error) {
            console.error('Ошибка при обновлении задания:', error);
        }
    }
    const handleDeleteAssignment = async () => {
        const confirmed = window.confirm('Вы уверены, что хотите удалить это задание?');

        if (!confirmed) return;
        try {
            await axios.delete(`http://localhost:5000/api/assignments/${assignment.id}`);
            alert("Задание успешно удалено!");
            navigate(`/classes/${courseSlug}`);
        } catch (error) {
            console.error('Ошибка при удалении задания:', error);
        }
    }
    const handleSubmit = async () => {
        if (!studentFiles || studentFiles.length === 0) {
            return alert('Пожалуйста, выберите файлы для загрузки.');
        }

        const formData = new FormData();
        formData.append('assignmentId', assignment.id);
        formData.append('studentId', user.id);
        formData.append('content', '');

        Array.from(studentFiles).forEach((file) => {
            formData.append('files', file);
        });

        try {
            const response = await axios.post('http://localhost:5000/api/submissions', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                alert('Ваше решение успешно отправлено!');
                fetchDataAndCourse();
            } else {
                alert('Ошибка при отправке решения.');
            }
        } catch (error) {
            console.error('Ошибка при отправке решения:', error);
            alert('Ошибка при отправке решения.');
        }
    };
    const handleResubmit = async () => {
        if (!newFiles || newFiles.length === 0) {
            return alert('Пожалуйста, выберите файлы для загрузки.');
        }

        const formData = new FormData();
        formData.append('assignmentId', assignment.id);
        formData.append('studentId', user.id);
        formData.append('content', '');

        Array.from(newFiles).forEach((file) => {
            formData.append('files', file);
        });

        try {
            const response = await axios.patch(`http://localhost:5000/api/submissions/${existingSubmission[0].id}/resubmit`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                alert('Ваше решение успешно отправлено повторно!');
                fetchDataAndCourse();
                setIsResubmitting(false);
            } else {
                alert('Ошибка при повторной отправке решения.');
            }
        } catch (error) {
            console.error('Ошибка при повторной отправке решения:', error);
            alert('Ошибка при повторной отправке решения.');
        }
    };
    const fetchDataAndCourse = async () => {
        try {
            const assignmentRes = await axios.get(`http://localhost:5000/api/assignments/${assignmentSlug}`);
            const assignmentData = assignmentRes.data;
            setAssignment(assignmentData);
            setCurrentAssignment(assignmentData);
            const courseRes = await axios.get(`http://localhost:5000/api/courses/groups/id/${assignmentData.groupId}`);
            setCourse(courseRes.data);
            setCurrentCourse(courseRes.data);
            const submissionRes = await axios.get(`http://localhost:5000/api/submissions/${assignmentData.id}`);
            setSubmissions(submissionRes.data);
        } catch (error) {
            console.error('Ошибка при загрузке данных:', error);
        } finally {
            setIsLoading(false);
        }
    };
    useEffect(() => {
        fetchDataAndCourse();
    }, [])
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
    const handleBtnAssessSubmission = async (selectedSubmissionId, grade, feedback) => {
        if (grade === null) {
            return alert("Выберите оценку");
        }
        try {
            await axios.patch(`http://localhost:5000/api/submissions/${selectedSubmissionId}/assess`, {
                grade,
                feedback,
            });
            fetchDataAndCourse();
            setIsJoinModalOpen(false);
        } catch (error) {
            console.error(error);
        }
    }
    return (
        <>
            {
                !isLoading ? (
                    <>
                        <div className="class-detail">
                            <div className="class-header" >
                                <div className="header-content" style={{ paddingTop: '0' }}>
                                    <h1 style={{ marginBottom: '0', marginTop: '0' }}>
                                        {assignment.title}
                                    </h1>
                                    <span style={{ color: '#666', fontSize: '14px' }}>{course.course.teacher.nickname} • {new Date(assignment.createdAt).toLocaleString("ru-RU", {
                                        day: "2-digit",
                                        month: "long",
                                        year: "numeric",
                                    })}</span>
                                    <p className="class-description">{assignment && assignment.description || "Описание отсутствует"}</p>
                                    {assignment.files.length > 0 && (
                                        <div className="file-attachments">
                                            <h4 className="attachments-title">Прикрепленные файлы</h4>
                                            <div className="attachments-list">
                                                {assignment.files.map((file) => (
                                                    <FileAttachment key={file.id} file={file} />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className='assignment-info-header-rightside' >
                                    <span className={`course-duration ${assignment.dueDate && new Date(assignment.dueDate) < new Date() ? 'expired' : ''}`}>
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            viewBox="0 0 16 16"
                                            style={{ fill: "currentColor", marginRight: "6px", verticalAlign: "middle" }}
                                        >
                                            <path d="M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3zM1 8a7 7 0 1 1 14 0A7 7 0 0 1 1 8z" />
                                            <path d="M8 5a.5.5 0 0 1 .5.5v2.2l1.6.9a.5.5 0 1 1-.5.9l-2-1.2V5.5A.5.5 0 0 1 8 5z" />
                                        </svg>
                                        {assignment.dueDate
                                            ? new Date(assignment.dueDate).toLocaleString("ru-RU", {
                                                day: "2-digit",
                                                month: "long",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit"
                                            })
                                            : "Не назначено"}
                                    </span>
                                    {
                                        user.role === "TEACHER" &&
                                        <div className="settings-menu-assignment">
                                            <button ref={buttonRef} className="menu-btn" onClick={toggleDropdown}>
                                                <span className="dots"></span>
                                            </button>
                                            <div ref={dropdownRef}>
                                                <ClassesDropdown isOpen={isDropdownOpen} onEditAssignment={handleEditAssigment} onDeleteAssignment={handleDeleteAssignment} />
                                            </div>
                                        </div>

                                    }
                                </div>
                            </div>
                            {
                                user && user.role === "TEACHER" ? (
                                    <div className="submissions-section" >
                                        <h2 className="submissions-title">Решения <span className="submissions-count">({submissions.length})</span></h2>
                                        <ul className="submissions-list">
                                            {
                                                submissions.map((submission) => (
                                                    <li className="submission-item" key={submission.id}
                                                        onClick={() => {
                                                            setSelectedSubmission(submission);
                                                            setIsJoinModalOpen(true);
                                                            setGrade(submission.grade || null);
                                                            setFeedback(submission.feedback || '');
                                                        }}>
                                                        <div className="submission-header">
                                                            <strong>{submission.student.nickname}</strong>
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
                                ) : (

                                    <div className="submissions-section">
                                        {existingSubmission.length > 0 ? (
                                            <div className="submission-container">
                                                <div className="submission-header">
                                                    <h2>Вы уже сдали задание</h2>
                                                    <span className="submission-date">
                                                        <strong>Дата сдачи:</strong>{" "}
                                                        {existingSubmission.length > 0 && new Date(existingSubmission[0].createdAt).toLocaleString("ru-RU")}
                                                    </span>
                                                </div>
                                                <div className="submitted-files" >
                                                    <h3 style={{ marginTop: '0px' }}>Загруженные файлы</h3>
                                                    <ul className="files-list">
                                                        {existingSubmission[0].files.length > 0 &&
                                                            existingSubmission[0].files.map((file) => (
                                                                <li key={file.id} className="file-item">
                                                                    <a href={`http://localhost:5000/${file.path}`} target="_blank" rel="noopener noreferrer">
                                                                        <span className="file-name">{file.fileName}</span>
                                                                    </a>
                                                                </li>
                                                            ))
                                                        }
                                                    </ul>
                                                </div>
                                                {existingSubmission[0].grade != null && (
                                                    <div className="submission-feedback">
                                                        <p><strong>Оценка:</strong> {existingSubmission[0].grade}</p>
                                                        <p><strong>Комментарий:</strong> {existingSubmission[0].feedback || "Комментарий отсутствует"}</p>
                                                    </div>
                                                )}
                                                <div className="submission-actions">
                                                    <button onClick={() => setIsResubmitting(true)} className="submission-button">
                                                        Пересдать задание
                                                    </button>
                                                </div>
                                                {isResubmitting && (
                                                    <div className="resubmit-form">
                                                        <h3 style={{ marginTop: '0px' }}>Загрузить новые файлы</h3>
                                                        <div className="submission-sumbit-form">
                                                            <input type="file" multiple onChange={(e) => setNewFiles(e.target.files)} />
                                                            {newFiles && newFiles.length > 0 ? (
                                                                Array.from(newFiles).map((file, index) => (
                                                                    <>
                                                                        <span key={index} className="selected-file-name">
                                                                            {file.name}
                                                                        </span>
                                                                        <br />
                                                                    </>
                                                                ))
                                                            ) : (
                                                                <span className="selected-file-name">Файлы не выбраны</span>
                                                            )}
                                                        </div>
                                                        <div className="submission-actions">
                                                            <button onClick={handleResubmit} className="submission-button submit-button">
                                                                Сдать повторно
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="submission-container new-submission">
                                                <div className="submission-header">
                                                    <h2>Загрузите решение</h2>
                                                </div>
                                                <div className="submission-sumbit-form">
                                                    <input type="file" multiple onChange={(e) => setStudentFiles(e.target.files)} />
                                                    {studentFiles && studentFiles.length > 0 ? (
                                                        Array.from(studentFiles).map((file, index) => (
                                                            <>
                                                                <span key={index} className="selected-file-name">
                                                                    {file.name}
                                                                </span>
                                                                <br />
                                                            </>
                                                        ))
                                                    ) : (
                                                        <span className="selected-file-name">Файлы не выбраны</span>
                                                    )}
                                                </div>
                                                <div className="submission-actions">
                                                    <button onClick={handleSubmit} className="submission-button submit-button">
                                                        Сдать
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )
                            }
                        </div>
                        <ClassesCreateClassModal isOpen={isJoinModalOpen} onClose={() => setIsJoinModalOpen(false)} onDone={handleBtnAssessSubmission}>
                            {selectedSubmission ? (
                                <>
                                    <div className="student-submission-header">
                                        <div className="student-info">
                                            <h2>
                                                Решение студента <span className="student-nickname">{selectedSubmission.student.nickname}</span>
                                            </h2>
                                        </div>
                                    </div>
                                    <div className="file-attachments-modal">
                                        <span className="attachments-title-modal" style={selectedSubmission.files.length > 0 ? {} : { marginBottom: '0px' }}>{selectedSubmission.files.length > 0 ? "Прикрепленные файлы" : "Прикрепленные файлы отсутствуют"}</span>
                                        <div className="attachments-list-modal">
                                            {selectedSubmission.files.map((file) => (
                                                <FileAttachment key={file.id} file={file} isModal={true} isSubmission={true} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="grade-section">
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
                                        className="submit-button"
                                        onClick={() => {
                                            handleBtnAssessSubmission(selectedSubmission.id, grade, feedback);
                                        }}
                                    >
                                        <Send size={18} className="submit-icon" />
                                        Отправить студенту
                                    </button>
                                </>
                            ) : (
                                <div className="loading-state">
                                    <div className="loading-spinner"></div>
                                    <p>Загрузка данных...</p>
                                </div>
                            )}
                        </ClassesCreateClassModal>
                    </>
                ) : (
                    <div className="loading-state">
                        <Loader />
                    </div>
                )
            }
            <ClassesCreateClassModal isOpen={isEditAssignmentModalOpen} onClose={() => { setisEditAssignmentModalOpen(false); setEditingAssignmentId(null); }} onDone={handleBtnEditAssignment}>
                <h2>Редактирование задания</h2>
                <input type='text' placeholder='Название задания' value={assignmentTitle} onChange={(e) => setassignmentTitle(e.target.value)} />
                <input type='text' placeholder='Описание задания' value={assignmentDescription} onChange={(e) => setassignmentDescription(e.target.value)} />
                <div className='input-with-hint'>
                    <span>Срок сдачи</span>
                    <input type='datetime-local' placeholder='Срок сдачи' value={assignmentDueDate} onChange={(e) => setassignmentDueDate(e.target.value)} />
                </div>
                <div className='input-with-hint'>
                    <span>Прикрепить файлы</span>
                    <input
                        type='file'
                        multiple
                        onChange={(e) => setAssignmentFiles(Array.from(e.target.files))}
                    />
                </div>
                <button onClick={handleBtnEditAssignment}>Редактировать</button>
            </ClassesCreateClassModal>
        </>
    )
}







