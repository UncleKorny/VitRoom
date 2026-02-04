import { useEffect, useState } from 'react';
import Table from '../components/Table';
import ModalEditing from '../modals/ModalEditing';
import Loader from '../components/Loader';
import ModalAddUser from '../modals/ModalAddUser';
import axios from 'axios';

function Users() {
    const [users, setUsers] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const [addUser, setAddUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const columns = [
        { key: 'nickname', label: 'Имя' },
        { key: 'email', label: 'Электронная почта' },
        { key: 'role', label: 'Роль' },
        { key: 'createdAt', label: 'Дата регистрации' },
    ];
    const isEditAdd = true;
    const isBlock = true;

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/users', {
                    withCredentials: true,
                });
    
                const updatedData = response.data.map(user => ({
                    ...user,
                    role: user.isAdmin ? 'Администратор' : 'Пользователь',
                    createdAt: new Date(user.createdAt).toLocaleString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                    }),
                }));
    
                setUsers(updatedData);
            } catch (error) {
                console.error('Ошибка при загрузке пользователей:', error);
            } finally {
                setIsLoading(false);
            }
        };
    
        fetchUsers();
    }, []);

    const handleEdit = (user) => {
        setEditingUser(user);
    };

    const handleDelete = (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить пользователя?')) return;

        fetch(`http://localhost:5000/api/users/${id}`, {
            method: 'DELETE',
        })
            .then(response => {
                if (!response.ok) throw new Error('Ошибка при удалении');
                setUsers(prevUsers => prevUsers.filter(user => user._id !== id));
            })
            .catch(error => console.error('Ошибка при удалении пользователя:', error));
    };

    const handleSave = (updatedUser) => {
        fetch(`http://localhost:5000/api/users/${updatedUser._id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                nickname: updatedUser.nickname,
                email: updatedUser.email,
                isAdmin: updatedUser.role === 'Администратор',
            }),
        })
            .then(response => {
                if (!response.ok) throw new Error('Ошибка при редактировании');
                setUsers(prevUsers =>
                    prevUsers.map(user => (user._id === updatedUser._id ? updatedUser : user))
                );
                setEditingUser(null);
            })
            .catch(error => console.error('Ошибка при редактировании пользователя:', error));
    };

    const handleAddUser = async (newUser) => {
        let nickname = newUser.nickname;
        let email = newUser.email;
        let role = newUser.role;
        let password = newUser.password;
        const user = {
            nickname,
            email,
            role,
            password
        }
        try {
            const response = await axios.post('http://localhost:5000/api/users/addUser', user);
            setUsers(prevUsers => [...prevUsers, response.data]);
            setAddUser(null);
        }
        catch (err) {
            console.error(err);
        }
    }
    const handleAdd = (user) => {
        setAddUser(user);
    }
    const handleBlock = async (userId) => {
        try {
            await axios.put(`http://localhost:5000/api/users/block/${userId}`);
            alert('Успешно заблокирован!');

        } catch (error) {
            console.error("Ошибка при блокировке пользователя:", error);
        }
    }
    return (
        <div className="dashboard">
            <h2>Пользователи</h2>
            {isLoading ? (
                <Loader />
            ) : (
                <Table columns={columns} data={users} onEdit={handleEdit} onDelete={handleDelete} onAdd={handleAdd} isEditAdd={isEditAdd} isBlock={isBlock} onBlock={handleBlock} />

            )}

            {editingUser && (
                <ModalEditing
                    user={editingUser}
                    onClose={() => setEditingUser(null)}
                    onSave={handleSave}
                />
            )}
            {addUser && (
                <ModalAddUser
                    user={addUser}
                    onClose={() => setAddUser(null)}
                    onAdd={handleAddUser}
                />
            )}
        </div>
    );
}

export default Users;
