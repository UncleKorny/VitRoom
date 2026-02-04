import React, { useEffect, useState } from "react";
import Table from "../components/Table";
import Loader from "../components/Loader";
import axios from "axios";

function BlockUsers() {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const columns = [
        { key: '_id', label: 'ID' },
        { key: 'nickname', label: 'Имя' },
        { key: 'email', label: 'Электронная почта' },
    ];
    const isUnBlock = true;

    useEffect(() => {
        const fetchData = async () => {
            const response = await axios.get('http://localhost:5000/api/users');
            const activeUsers = response.data.filter(user => user.isBlocked);
            setUsers(activeUsers);
            setIsLoading(false);
        }

        fetchData();
    })

    const handleUnBlock = async (userId) => {
        try {
            const response = await axios.put(`http://localhost:5000/api/users/unblock/${userId}`);
            const blockedUsers = response.data.filter(user => user.isBlocked);
            setUsers(blockedUsers);
            
        } catch (error) {
            console.error("Ошибка при разблокировке пользователя:", error);
        }
    }

    return (
        <div className="dashboard">
            <h2>Заблокированные пользователи</h2>
            {isLoading ? (
                <Loader />
            ) : (
                <Table columns={columns} data={users} isUnBlock={isUnBlock} onUnBlock={handleUnBlock} />

            )}
        </div>
    )
}

export default BlockUsers;