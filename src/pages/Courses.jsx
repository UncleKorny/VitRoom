import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Loader from "../components/Loader";
import axios from "axios";

function Courses() {
    const [courses, setCourses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const columns = [
        { key: 'title', label: 'Название' },
        { key: 'description', label: 'Описание' },
        { key: 'teacher.nickname', label: 'Имя преподавателя' },
    ];
    const fetchData = async () =>{
        try {
            const res = await axios.get('http://localhost:5000/api/courses/getAllCourses', {
              withCredentials: true,
            });
            setCourses(res.data);
          } catch (err) {
            console.error('Ошибка загрузки курсов:', err);
          }
    }
    useEffect(() => {
        fetchData();
        setIsLoading(false);
    }, []);
    return (
        <div className="dashboard">
            <h2>Курсы</h2>
            {isLoading ? (
                <Loader />
            ) : (
                <Table columns={columns} data={courses} />

            )}
        </div>
    );
}

export default Courses;