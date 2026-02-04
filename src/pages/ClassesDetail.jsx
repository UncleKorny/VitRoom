import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import './ClassesDetail.css';
import ClassesDropdown from '../modals/ClassesDropdown';
import ClassesCreateClassModal from '../modals/ClassesCreateClassModal';
import { useAuth } from '../context/AuthContext';
import { useCourse } from '../context/CourseContext';
import Select from 'react-select';
import ClassesDropdownSettings from '../modals/ClassesDropdownSettings';
import ClassesAssignmentDropdown from '../modals/ClassesAssignmentDropdown';
import { Users, ChevronRight, Calendar, BookOpen, Loader, Trash } from "lucide-react"
import ClassHeader from '../components/ClassHeader';
import GroupsList from '../components/GroupsList';

export default function ClassesDetail({ refreshCourses }) {
    const { slug } = useParams();
    const { user } = useAuth();
    const [course, setCourse] = useState();
    const [groups, setGroups] = useState();
    const [isLoading, setIsLoading] = useState(true);
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);
    const buttonAssignmentRef = useRef(null);
    const dropdownAssignmentRef = useRef(null);
    const location = useLocation();
    const navigate = useNavigate();
    const [isEditClassModalOpen, setisEditClassModalOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isDropdownAssignmentOpen, setIsDropdownAssignmentOpen] = useState(false);
    const [isAddAssignmentModalOpen, setisAddAssignmentModalOpen] = useState(false);
    const [isEditAssignmentModalOpen, setisEditAssignmentModalOpen] = useState(false);
    const [isAddGroupModalOpen, setisAddGroupModalOpen] = useState(false);
    const [classDescription, setClassDescription] = useState();
    const [classTitle, setClassTitle] = useState();
    const [openDropdownId, setOpenDropdownId] = useState(null);
    const [groupTitle, setgroupTitle] = useState();
    const [groupDescription, setgroupDescription] = useState();
    const [assignmentTitle, setassignmentTitle] = useState();
    const [assignmentDescription, setassignmentDescription] = useState();
    const [assignmentDueDate, setassignmentDueDate] = useState();
    const [assignmentFiles, setAssignmentFiles] = useState([]);
    const { setCurrentCourse, setCurrentAssignment } = useCourse();
    const [dropdownPosition, setDropdownPosition] = useState(null);
    const [editingAssignmentId, setEditingAssignmentId] = useState(null);
    const [resolveType, setResolveType] = useState(null);
    const [editingGroupId, setEditingGroupId] = useState(null);
    const [isEditGroupModalOpen, setisEditGroupModalOpen] = useState(false);
    const [isAddPostModalOpen, setisAddPostModalOpen] = useState(false);
    const [postTitle, setpostTitle] = useState();
    const [postDescription, setpostDescription] = useState();
    const [showComments, setShowComments] = useState({});
    const [newComment, setNewComment] = useState({});
    const toggleDropdown = (e) => {
        e.preventDefault();
        if (!buttonRef.current) return;

        const buttonRect = buttonRef.current.getBoundingClientRect();
        setDropdownPosition({
            top: buttonRect.top + window.scrollY,
            left: buttonRect.left + window.scrollX,
        });

        setIsDropdownOpen(prev => !prev);
    }
    const dropdownRefs = useRef({});
    const toggleDropdownAssignment = (e, assignmentId) => {
        e.preventDefault();
        e.stopPropagation();
        setOpenDropdownId(prev => prev === assignmentId ? null : assignmentId);
    }
    const handleToggleDropdownAssignment = () => {
        setIsDropdownAssignmentOpen(prev => !prev);
    }
    const handleCreateAssignment = () => {
        setisAddAssignmentModalOpen(true);
    }
    const handleCreateTest = () => {
        navigate(`/classes/${course.slug}/tests/create`);
    }
    const toggleComments = (postId) => {
        setShowComments(prev => ({
            ...prev,
            [postId]: !prev[postId]
        }));
    };

    const handleCommentChange = (postId, value) => {
        setNewComment(prev => ({
            ...prev,
            [postId]: value
        }));
    };

    const handleCommentSubmit = async (postId) => {
        const commentText = newComment[postId]?.trim();
        if (!commentText) return;

        const response = await axios.post(`http://localhost:5000/api/courses/posts/${postId}/comments`, {
            content: commentText
        });
        if (response.status === 200) {
            alert('Комментарий успешно добавлен.');
        }
        setNewComment(prev => ({
            ...prev,
            [postId]: ""
        }));
        fetchResolve();
    };
    const handleDeleteAssignment = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const agree = window.confirm("Вы уверены что хотите удалить задание?");
        if (agree) {
            await axios.delete(`http://localhost:5000/api/assignments/${openDropdownId}`)
            fetchResolve();
        }
    }
    const handleBtnEditAssignment = async () => {
        if (!assignmentTitle || !assignmentDescription || !assignmentDueDate) {
            alert('Пожалуйста, заполните все поля.');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('title', assignmentTitle);
            formData.append('description', assignmentDescription);
            formData.append('dueDate', assignmentDueDate);
            assignmentFiles.forEach(file => {
                formData.append('files', file);
            });

            const response = await axios.patch(
                `http://localhost:5000/api/assignments/${editingAssignmentId}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.status === 200) {
                alert('Задание успешно обновлено.');
                setisEditAssignmentModalOpen(false);
                setEditingAssignmentId(null);
                fetchResolve();
            }
        } catch (error) {
            console.error('Ошибка при обновлении задания:', error);
            alert('Не удалось обновить задание. Попробуйте еще раз.');
        }
    }
    const handleBtnCreatePost = async () => {
        if (!postDescription) {
            alert('Пожалуйста, напишите что-нибудь.');
            return;
        }
        try {
            await axios.post('http://localhost:5000/api/courses/' + course.id + '/posts', {
                content: postDescription,
                courseId: course.id
            });
            alert('Пост успешно добавлен.');
            setisAddPostModalOpen(false);
            setpostTitle('');
            setpostDescription('');
            fetchResolve();
        } catch (error) {
            console.error('Ошибка при создании поста:', error);
            alert('Не удалось создать пост. Попробуйте еще раз.');
        }
    }
    const handleCreateGroup = () => {
        setisAddGroupModalOpen(true);
    }
    const handleCreatePost = () => {
        setisAddPostModalOpen(true);
    }
    const handleBtnEditClass = async () => {
        if (!classTitle || !classDescription) {
            alert('Пожалуйста, заполните все поля.');
            return;
        }
        try {
            const response = await axios.patch(`http://localhost:5000/api/courses/${course.id}/edit`, {
                title: classTitle,
                description: classDescription
            });
            if (response.status === 200) {
                alert('Класс успешно обновлен.');
                setisEditClassModalOpen(false);
                fetchResolve();
            }
        } catch (error) {
            console.error('Ошибка при обновлении класса:', error);
            alert('Не удалось обновить класс. Попробуйте еще раз.');
        }
    }
    const handleBtnCreateGroup = async () => {
        if (!groupTitle) {
            alert('Пожалуйста, введите название группы.');
            return;
        }
        try {
            const response = await axios.post('http://localhost:5000/api/courses/' + course.id + '/groups', {
                name: groupTitle,
                description: groupDescription
            });
            alert('Группа успешно добавлена.');
            setisAddGroupModalOpen(false);
            setgroupTitle('');
            setgroupDescription('');
            fetchResolve();
        } catch (error) {
            console.error('Ошибка при создании группы:', error);
        }
    }
    useEffect(() => {
        function handleClickOutsideAssignment(event) {
            if (openDropdownId !== null) {
                const currentDropdownRef = dropdownRefs.current[openDropdownId];
                if (currentDropdownRef && !currentDropdownRef.contains(event.target)) {
                    setOpenDropdownId(null);
                }
            }
        }

        document.addEventListener("mousedown", handleClickOutsideAssignment);
        return () => {
            document.removeEventListener("mousedown", handleClickOutsideAssignment);
        };
    }, [openDropdownId]);
    const handleEditClass = () => {
        setisEditClassModalOpen(true);
        setIsDropdownOpen(false);
        setClassDescription(course.description);
        setClassTitle(course.title);
    }
    const handleArchiveCourse = async () => {
        const agree = window.confirm("Вы уверены что хотите архивировать класс?");
        if (agree) {
            await axios.patch(`http://localhost:5000/api/courses/${course.id}/archive`)
            refreshCourses();
            navigate('/classes');
        }
    }
    const handleRemoveArchiveClass = async () => {
        const agree = window.confirm("Вы уверены что хотите разархивировать класс?");
        if (agree) {
            await axios.patch(`http://localhost:5000/api/courses/${course.id}/removeArchive`)
            refreshCourses();
            navigate('/classes');
        }
    }
    const handleEditAssignment = (assignmentId) => {
        const assignment = course.assignments.find(a => a.id === assignmentId);
        if (assignment) {
            setEditingAssignmentId(assignmentId);
            setassignmentTitle(assignment.title || '');
            setassignmentDescription(assignment.description || '');
            setassignmentDueDate(assignment.dueDate ? assignment.dueDate.slice(0, 16) : '');
            setAssignmentFiles([]);
            setisEditAssignmentModalOpen(true);
            setOpenDropdownId(null);
        } else {
            console.log('Задание не найдено по id:', assignmentId);
        }
    }
    const handleDeletePost = async (post) => {
        if (confirm("Вы действительно хотите удалить информацию?")){
            try{
                await axios.delete(`http://localhost:5000/api/courses/posts/${post.id}`);
                fetchResolve();
            }
            catch(err){
                console.log(err);
            }
        }
    }
    const handleBtnCreateClass = async () => {
        if (!assignmentTitle || !course?.id) {
            alert('Заполните название задания и выберите курс.');
            return;
        }

        const formData = new FormData();
        formData.append('title', assignmentTitle);
        formData.append('description', assignmentDescription || 'Описание отсутствует');
        formData.append('dueDate', assignmentDueDate || '');
        formData.append('courseId', course.id.toString());

        assignmentFiles.forEach(file => {
            formData.append('files', file);
        });
        try {
            const response = await axios.post('http://localhost:5000/api/assignments', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                alert('Задание успешно добавлено');
                setisAddAssignmentModalOpen(false);
                setassignmentTitle('');
                setassignmentDescription('');
                setassignmentDueDate('');
                setAssignmentFiles([]);
                fetchResolve();
            } else {
                alert('Ошибка при создании задания');
            }
        } catch (error) {
            console.error('Ошибка при создании задания:', error);
        }
    }
    const handleGroupClick = (group) => {
        navigate(`/classes/${group.slug}`);
    }
    const fetchTeacherData = async () => {
        const response1 = await axios.get('http://localhost:5000/api/courses/' + slug);
        const response2 = await axios.get('http://localhost:5000/api/courses/' + slug + '/groups');
        setCourse(response1.data);
        setCurrentCourse(response1.data);
        setCurrentAssignment(null);
        setGroups({
            ...response2.data,
            courseTitle: response1.data.title
        });
        setIsLoading(false);
    }
    const fetchStudentData = async () => {
        const response1 = await axios.get('http://localhost:5000/api/courses/group/' + slug);
        console.log(response1.data);
        setCourse(response1.data);
        setCurrentCourse(response1.data);
        setCurrentAssignment(null);
        setIsLoading(false);
    }
    const fetchResolve = async () => {
        const response = await axios.get('http://localhost:5000/api/courses/resolve/' + slug);
        setIsLoading(true);
        setCourse(null);
        setResolveType(response.data.type);
        if (response.data.type === 'course') {
            fetchTeacherData();
        } else if (response.data.type === 'group') {
            fetchStudentData();
        }
    }
    useEffect(() => {
        fetchResolve();
    }, [slug])
    useEffect(() => {
        setIsDropdownOpen(false);
    }, [location.pathname]);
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
    useEffect(() => {
        function handleClickOutsideAssignment(event) {
            if (isDropdownAssignmentOpen) {
                if (dropdownAssignmentRef.current && !dropdownAssignmentRef.current.contains(event.target)) {
                    setIsDropdownAssignmentOpen(false);
                }
            }
        }
        document.addEventListener("mousedown", handleClickOutsideAssignment)
        return () => {
            document.removeEventListener("mousedown", handleClickOutsideAssignment)
        }
    }, [dropdownAssignmentRef, isDropdownAssignmentOpen]);
    const handleLeaveClass = async () => {
        const agree = window.confirm("Вы уверены что хотите покинуть класс?");
        if (agree) {
            await axios.patch(`http://localhost:5000/api/courses/${course.id}/leave`, {
                studentId: user.id
            })
            refreshCourses();
            navigate('/classes');
        }
    }
    const handleBtnEditGroup = async () => {
        if (!groupTitle) {
            alert('Пожалуйста, введите название группы.');
            return;
        }
        try {
            await axios.put(`http://localhost:5000/api/courses/groups/${editingGroupId}`, {
                name: groupTitle,
                description: groupDescription
            });
            alert('Группа успешно обновлена.');
            setisEditGroupModalOpen(false);
            setgroupTitle('');
            setgroupDescription('');
            fetchResolve();
        } catch (error) {
            console.error('Ошибка при обновлении группы:', error);
        }
    }
    const handleEditGroup = () => {
        setisEditGroupModalOpen(true);
        setEditingGroupId(course.id);
        setgroupTitle(course.name);
        setgroupDescription(course.description);
    }
    const handleDeleteGroup = async () => {
        const agree = window.confirm("Вы уверены что хотите удалить группу?");
        if (agree) {
            await axios.delete(`http://localhost:5000/api/courses/groups/${course.id}`);
            fetchResolve();
            navigate(-1);
        }
    }
    const isTeacher = user && user.role === "TEACHER";
    const isStudent = user && user.role === "STUDENT";
    const isGroup = resolveType === "group";
    const isCourse = resolveType === "course";
    const isArchived = course && course.isArchived;
    const hasGroups = groups && groups.groups && groups.groups.length > 0;
    const showHeaderActions = isGroup && course && !isArchived && isTeacher;
    const showAssignmentBtn = isTeacher && course && !isArchived;
    const showCourseTitle = isCourse && course?.title;
    const showGroupTitle = isTeacher && isGroup && course?.course?.title && course?.name;
    const showStudentGroupTitle = isGroup && course?.course?.title && isStudent;
    const showOtherTitle = !isGroup && !isCourse && course?.course?.title;

    return (<>
        {!isLoading ? (
            <>
                <div className='class-detail' >
                    <ClassHeader
                        user={user}
                        resolveType={resolveType}
                        course={course}
                        buttonRef={buttonRef}
                        dropdownRef={dropdownRef}
                        isDropdownOpen={isDropdownOpen}
                        toggleDropdown={toggleDropdown}
                        handleEditClass={handleEditClass}
                        handleArchiveCourse={handleArchiveCourse}
                        handleRemoveArchiveClass={handleRemoveArchiveClass}
                        handleLeaveClass={handleLeaveClass}
                        handleEditGroup={handleEditGroup}
                        handleDeleteGroup={handleDeleteGroup}
                        buttonAssignmentRef={buttonAssignmentRef}
                        dropdownAssignmentRef={dropdownAssignmentRef}
                        isDropdownAssignmentOpen={isDropdownAssignmentOpen}
                        handleToggleDropdownAssignment={handleToggleDropdownAssignment}
                        handleCreateAssignment={handleCreateAssignment}
                        handleCreateTest={handleCreateTest}
                        handleCreateGroup={handleCreateGroup}
                        handleCreatePost={handleCreatePost}
                        isTeacher={isTeacher}
                        isStudent={isStudent}
                        isGroup={isGroup}
                        isCourse={isCourse}
                        isArchived={isArchived}
                        hasGroups={hasGroups}
                        showHeaderActions={showHeaderActions}
                        showAssignmentBtn={showAssignmentBtn}
                        showCourseTitle={showCourseTitle}
                        showGroupTitle={showGroupTitle}
                        showStudentGroupTitle={showStudentGroupTitle}
                        showOtherTitle={showOtherTitle}
                    />
                    <div className="assignments-section">
                        {resolveType == "course" ? (
                            <GroupsList groups={groups} handleGroupClick={handleGroupClick} />
                        ) : (
                            <div></div>
                        )}
                        {
                            resolveType == "group" &&
                            (() => {
                                const combinedItems = [
                                    ...(course.assignments?.map(a => ({ ...a, type: 'assignment' })) || []),
                                    ...(course.tests?.map(t => ({ ...t, type: 'test' })) || []),
                                    ...(course.posts?.map(p => ({ ...p, type: 'post' })) || [])
                                ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                                return combinedItems.length > 0 ? (
                                    <>
                                        <h2>Лента</h2>
                                        <ul className="assignment-list">
                                            {combinedItems.map((item) => (
                                                item.type === 'post' ? (
                                                    <li key={item.id} className="feed-post">
                                                        <div className="post-header">
                                                            <div className="post-avatar">
                                                                <div className="post-avatar-circle" style={{ backgroundColor: item.author.avatarColor }}>{item.author.nickname.charAt(0).toUpperCase()}</div>
                                                            </div>
                                                            <div className="post-title-section">
                                                                <h3 className="post-title">{item.author.nickname}</h3>
                                                                <div className="post-meta">
                                                                    <span className="post-date">
                                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                            <circle cx="12" cy="12" r="10" />
                                                                            <polyline points="12,6 12,12 16,14" />
                                                                        </svg>
                                                                        {new Date(item.createdAt).toLocaleString("ru-RU", {
                                                                            day: "2-digit",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                            hour: "2-digit",
                                                                            minute: "2-digit",
                                                                        })}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="post-delete-action">
                                                                <button className="delete-post-btn" onClick={()=>handleDeletePost(item)}>
                                                                    <Trash className="icon" size={18} color="var(--text-secondary)" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="post-content">
                                                            <p>{item.content}</p>
                                                        </div>

                                                        <div className="post-actions">
                                                            <button onClick={() => toggleComments(item.id)} className="comments-toggle-btn">
                                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                                                </svg>
                                                                <span>{showComments[item.id] ? "Скрыть комментарии" : `Комментарии (${item.comments?.length || 0})`}</span>
                                                            </button>
                                                        </div>

                                                        {showComments[item.id] && (
                                                            <div className="comments-section">
                                                                {item.comments && item.comments.length > 0 ? (
                                                                    <div className="comments-list">
                                                                        {item.comments.map((comment, index) => (
                                                                            <div key={index} className="comment-item">
                                                                                <div className="comment-avatar">
                                                                                    <div className="avatar-circle" style={{ backgroundColor: comment.author.avatarColor }}>{comment.author.nickname.charAt(0).toUpperCase()}</div>
                                                                                </div>
                                                                                <div className="comment-content">
                                                                                    <div className="comment-header">
                                                                                        <span className="comment-author">{comment.author.nickname}</span>
                                                                                        <span className="comment-date">
                                                                                            {new Date(comment.createdAt).toLocaleString("ru-RU", {
                                                                                                day: "2-digit",
                                                                                                month: "short",
                                                                                                hour: "2-digit",
                                                                                                minute: "2-digit",
                                                                                            })}
                                                                                        </span>
                                                                                    </div>
                                                                                    <div className="comment-text">{comment.content}</div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <div className="no-comments">
                                                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                                                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                                                        </svg>
                                                                        <span>Пока нет комментариев</span>
                                                                    </div>
                                                                )}

                                                                <div className="comment-form">
                                                                    <div className="comment-input-wrapper">
                                                                        <textarea
                                                                            className="comment-input"
                                                                            placeholder="Напишите комментарий..."
                                                                            value={newComment[item.id] || ""}
                                                                            onChange={(e) => handleCommentChange(item.id, e.target.value)}
                                                                            rows="3"
                                                                        />
                                                                        <button
                                                                            onClick={() => handleCommentSubmit(item.id)}
                                                                            className="comment-submit-btn"
                                                                            disabled={!newComment[item.id]?.trim()}
                                                                        >
                                                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                                <line x1="22" y1="2" x2="11" y2="13" />
                                                                                <polygon points="22,2 15,22 11,13 2,9 22,2" />
                                                                            </svg>
                                                                            Отправить
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </li>
                                                ) : (
                                                    <Link
                                                        to={item.type === 'assignment'
                                                            ? `/classes/${course.slug}/${item.slug}/detail`
                                                            : `/classes/${course.slug}/tests/${item.slug}/detail`
                                                        }
                                                        key={item.id}
                                                    >
                                                        <li key={item.id} className="assignment-item">
                                                            <div className='assignment-item-header'>
                                                                <h3>{item.title}</h3>
                                                            </div>
                                                            <div className='assignment-item-header-rightside' style={{ display: 'flex' }}>
                                                                <span className={`course-duration ${item.dueDate && new Date(item.dueDate) < new Date() ? 'expired' : ''}`}>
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
                                                                    {item.dueDate
                                                                        ? new Date(item.dueDate).toLocaleString("ru-RU", {
                                                                            day: "2-digit",
                                                                            month: "long",
                                                                            year: "numeric",
                                                                            hour: "2-digit",
                                                                            minute: "2-digit"
                                                                        })
                                                                        : "Не назначено"}
                                                                </span>
                                                                {
                                                                    user && user.role !== "STUDENT" && item.type === 'assignment' ? (
                                                                        <div className="settings-menu-for-Assignment">
                                                                            <div ref={el => dropdownRefs.current[item.id] = el} className="settings-menu-btn-for-assignment" onClick={(e) => toggleDropdownAssignment(e, item.id)}>
                                                                                <span className="dots"></span>
                                                                            </div>
                                                                            <div ref={el => dropdownRefs.current[item.id] = el} onClick={(e) => e.stopPropagation()}>
                                                                                <ClassesDropdown isOpen={openDropdownId === item.id} onEditAssignment={() => handleEditAssignment(item.id)} onDeleteAssignment={handleDeleteAssignment} />
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className='settings-menu-for-Assignment'>
                                                                            <div className="settings-menu-btn-for-assignment"></div>
                                                                        </div>
                                                                    )
                                                                }
                                                                <div></div>
                                                            </div>
                                                            <span className='assignment-item-smalltext'>{new Date(item.createdAt).toLocaleString("ru-RU", {
                                                                day: "2-digit",
                                                                month: "long",
                                                                year: "numeric",
                                                            })}</span>
                                                        </li>
                                                    </Link>
                                                )
                                            ))}
                                        </ul>
                                    </>
                                ) : (
                                    <p>Пока нет заданий и постов</p>
                                );
                            })()}

                    </div>
                </div>

            </>
        ) : (
            <div className='loader-container'>
                <Loader />
            </div>
        )
        }
        <ClassesCreateClassModal isOpen={isAddGroupModalOpen} onClose={() => setisAddGroupModalOpen(false)} onDone={handleBtnCreateGroup}>
            <h2>Добавить группу для {course ? course.title : ''}</h2>
            <input type='text' placeholder='Название группы' value={groupTitle} onChange={(e) => setgroupTitle(e.target.value)} />
            <textarea
                className="comment-input"
                placeholder="Описание группы"
                value={groupDescription}
                onChange={(e) => setgroupDescription(e.target.value)}
                style={{ padding: '14px 16px' }}
            />
            <button onClick={handleBtnCreateGroup}>Добавить</button>
        </ClassesCreateClassModal>
        <ClassesCreateClassModal isOpen={isEditGroupModalOpen} onClose={() => setisEditGroupModalOpen(false)} onDone={handleBtnEditGroup}>
            <h2>Редактировать группу {course ? course.title : ''}</h2>
            <input type='text' placeholder='Название группы' value={groupTitle} onChange={(e) => setgroupTitle(e.target.value)} />
            <div className="comment-section input-with-hint">
                <textarea
                    className="comment-input"
                    placeholder="Описание группы"
                    value={groupDescription}
                    onChange={(e) => setgroupDescription(e.target.value)}
                    style={{ padding: '14px 16px' }}
                />
            </div>
            <button onClick={handleBtnEditGroup}>Редактировать</button>
        </ClassesCreateClassModal>
        <ClassesCreateClassModal isOpen={isAddAssignmentModalOpen} onClose={() => setisAddAssignmentModalOpen(false)} onDone={handleBtnCreateClass}>
            <h2>Добавить задание для {course ? course.title : ''}</h2>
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
            <button onClick={handleBtnCreateClass}>Добавить</button>
        </ClassesCreateClassModal>
        <ClassesCreateClassModal isOpen={isEditClassModalOpen} onClose={() => setisEditClassModalOpen(false)} onDone={handleBtnEditClass}>
            <h2>Редактировать класс {course ? course.title : ''}</h2>
            <input type='text' placeholder='Название класса' value={classTitle} onChange={(e) => setClassTitle(e.target.value)} />
            <div className="comment-section input-with-hint">
                <textarea
                    className="comment-input"
                    placeholder="Описание класса"
                    value={classDescription}
                    onChange={(e) => setClassDescription(e.target.value)}
                    style={{ padding: '14px 16px' }}
                />
            </div>
            <button onClick={handleBtnEditClass}>Редактировать</button>
        </ClassesCreateClassModal>
        <ClassesCreateClassModal isOpen={isEditAssignmentModalOpen} onClose={() => {
            setisEditAssignmentModalOpen(false);
            setEditingAssignmentId(null);
            setassignmentTitle('');
            setassignmentDescription('');
            setassignmentDueDate('');
            setAssignmentFiles([]);
        }} onDone={handleBtnEditAssignment}>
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
        <ClassesCreateClassModal isOpen={isAddPostModalOpen} onClose={() => setisAddPostModalOpen(false)} onDone={handleBtnCreatePost}>
            <h2>Добавить информацию для {course ? course.name : ''}</h2>
            <textarea
                className="comment-input"
                placeholder="Напишите что-то..."
                value={postDescription}
                onChange={(e) => setpostDescription(e.target.value)}
                style={{ padding: '14px 16px' }}
            />
            <button onClick={handleBtnCreatePost}>Добавить</button>
        </ClassesCreateClassModal>
    </>
    )
}
