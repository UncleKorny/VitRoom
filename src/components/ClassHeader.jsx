import React from 'react';
import ClassesDropdownSettings from '../modals/ClassesDropdownSettings';
import ClassesAssignmentDropdown from '../modals/ClassesAssignmentDropdown';
import { Users } from 'lucide-react';

export default function ClassHeader({
    user,
    resolveType,
    course,
    buttonRef,
    dropdownRef,
    isDropdownOpen,
    toggleDropdown,
    handleEditClass,
    handleArchiveCourse,
    handleRemoveArchiveClass,
    handleLeaveClass,
    buttonAssignmentRef,
    dropdownAssignmentRef,
    isDropdownAssignmentOpen,
    handleToggleDropdownAssignment,
    handleCreateAssignment,
    handleCreateTest,
    handleCreateGroup,
    handleEditGroup,
    handleDeleteGroup,
    handleCreatePost,
    isTeacher,
    isStudent,
    isGroup,
    isCourse,
    isArchived,
    hasGroups,
    showHeaderActions,
    showAssignmentBtn,
    showCourseTitle,
    showGroupTitle,
    showStudentGroupTitle,
    showOtherTitle
}) {
    return (
        <div className="class-header">
            {showHeaderActions && (
                <div className="header-actions">
                    <div className="class-code">
                        <span>Код класса:</span>
                        <div className="code-display">
                            <code>{course.inviteCode || "ABC123"}</code>
                            <button className="copy-btn" onClick={() => {
                                navigator.clipboard.writeText(course.inviteCode || "ABC123");
                                alert("Код скопирован!");
                            }}>
                                <span className="copy-icon"></span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <div className="settings-menu">
                <div style={{ position: 'relative', display: 'inline-block' }}>
                    <div ref={buttonRef} className="menu-btn" onClick={toggleDropdown}>
                        <span className="dots"></span>
                    </div>
                    <div ref={dropdownRef} style={{ position: 'absolute', top: '100%', right: '220px', }}>
                        <ClassesDropdownSettings
                            isOpen={isDropdownOpen}
                            onEditClass={handleEditClass}
                            onArchiveClass={handleArchiveCourse}
                            onRemoveArchiveClass={handleRemoveArchiveClass}
                            onLeaveClass={handleLeaveClass}
                            isGroup={isGroup}
                            onEditGroup={handleEditGroup}
                            onDeleteGroup={handleDeleteGroup}
                            classes={course}
                        />
                    </div>
                </div>
            </div>
            {course && (
                <div className="header-content">
                    <div className='header-content-flex'>
                        {showGroupTitle && (
                            <h1 style={{ margin: "0px" }}>{course.course.title + " / " + course.name}</h1>
                        )}
                        {showCourseTitle && (
                            <h1 style={{ margin: "0px" }}>{course.title}</h1>
                        )}
                        {showOtherTitle && (
                            <h1 style={{ margin: "0px" }}>{course.course.title}</h1>
                        )}
                        {showStudentGroupTitle && (
                            <h1 style={{ margin: "0px" }}>{course.course.title}</h1>
                        )}
                        <div className="course-meta">
                            {isArchived ? (
                                <span className="course-status-archived">Архивный класс</span>
                            ) : (
                                <span className="course-status-active">Активный класс</span>
                            )}
                            {course.duration && <span className="course-duration">{course.duration}</span>}
                        </div>
                    </div>
                    <p className="class-description">{course.description || "Описание отсутствует"}</p>
                </div>
            )}
            {showAssignmentBtn ? (
                <div className='assignment-btn-dropdown'>
                    <div style={{ position: "relative" }}>
                        {isGroup ? (
                            <>
                                <button ref={buttonAssignmentRef} className="classes-add-btn" onClick={handleToggleDropdownAssignment}>
                                    <svg focusable="false" width="60" height="60" viewBox="0 0 24 24" className="NMm5M" fill="#00897b">
                                        <path d="M20 13h-7v7h-2v-7H4v-2h7V4h2v7h7v2z"></path>
                                    </svg>
                                </button>
                                <div ref={dropdownAssignmentRef} style={{ position: 'absolute', top: '60%', right: '155px', }} >
                                    <ClassesAssignmentDropdown isOpen={isDropdownAssignmentOpen} onAddAssignment={handleCreateAssignment} onAddTest={handleCreateTest} onAddPost={handleCreatePost} />
                                </div>
                            </>
                        ) : (
                            <button className="classes-add-btn" onClick={handleCreateGroup}>
                                <svg focusable="false" width="60" height="60" viewBox="0 0 24 24" className="NMm5M" fill="#00897b">
                                    <path d="M20 13h-7v7h-2v-7H4v-2h7V4h2v7h7v2z"></path>
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div></div>
            )}
        </div>
    );
} 