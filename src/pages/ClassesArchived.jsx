import React from 'react';
import './ClassesArchived.css';
import { useState } from "react";
import ClassCard from "../components/ClassCard";

export default function ClassesArchived({ classes = [], refreshCourses }) {
    const [loading, setLoading] = useState(false);
    const archivedClasses = classes ? classes.filter(cls => cls.isArchived) : [];
    
    return (
        <div className="page-layout">
            <div className="main-content">
                {loading ? (
                    <p>Загрузка...</p>
                ) : (
                    archivedClasses.length > 0 ? (
                        <div className="classes-grid">
                            {archivedClasses.map((cls) => (
                                <ClassCard
                                    key={cls.id}
                                    id={cls.id}
                                    classes={cls}
                                    refreshCourses={refreshCourses}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="classes-archived-notfound-container">
                            <div className="classes-archived-notfound">
                                На данный момент архивных курсов нет
                            </div>
                        </div>
                    )
                )}
            </div>
        </div>

    )
}