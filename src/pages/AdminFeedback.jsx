import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Loader from "../components/Loader";

function AdminFeedback() {
    const [questions, setQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const columns = [
        { key: 'nickname', label: 'Имя' },
        { key: 'email', label: 'Электронная почта' },
        { key: 'question', label: 'Вопрос' },
        { key: 'createdAt', label: 'Дата создания' }
    ];

    useEffect(() => {
        fetch('http://localhost:5000/api/feedback')
            .then(response => response.json())
            .then(data => {
                const updatedData = data.map(feedback => ({
                    ...feedback,
                    createdAt: new Date(feedback.createdAt).toLocaleString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                    }),
                }));
                setQuestions(updatedData);
                setIsLoading(false);
            })
            .catch(error => { console.error('Ошибка при загрузке сообщений:', error); setIsLoading(false); });
    }, []);

    const handleDelete = (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить сообщение?')) return;

        fetch(`http://localhost:5000/api/feedback/${id}`, {
            method: 'DELETE',
        })
            .then(response => {
                if (!response.ok) throw new Error('Ошибка при удалении');
                setQuestions(prevQuestion => prevQuestion.filter(questions => questions._id !== id));
            })
            .catch(error => console.error('Ошибка при удалении пользователя:', error));
    }
    return (
        <div className="dashboard">
            <h2>Сообщения от пользователей</h2>
            {isLoading ? (
                <Loader />
            ) : (
                <Table columns={columns} data={questions} onDelete={handleDelete} />

            )}
        </div>
    )
}

export default AdminFeedback;