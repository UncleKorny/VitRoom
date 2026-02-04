import React, { createContext, useState, useContext } from 'react';

const CourseContext = createContext();

export const CourseProvider = ({ children }) => {
    const [currentCourse, setCurrentCourse] = useState(null);
    const [currentAssignment, setCurrentAssignment] = useState(null);

    return (
        <CourseContext.Provider value={{ currentCourse, setCurrentCourse, currentAssignment, setCurrentAssignment }}>
            {children}
        </CourseContext.Provider>
    );
};

export const useCourse = () => useContext(CourseContext);
