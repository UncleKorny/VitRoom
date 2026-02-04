import React, { useState } from "react";

function ModalAddUser({ user, onClose, onAdd }) {
    const [nickname, setNickname] = useState(user.nickname);
    const [email, setEmail] = useState(user.email);
    const [role, setRole] = useState("Пользователь");
    const [password, setPassword] = useState(user.password);
    const handleAdd = () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!nickname || !email || !password) {
            alert("Заполните все поля");
            return;
        }

        if (!emailRegex.test(email)) {
            alert("Введите email в виде example@example.com");
            return;
        }

        onAdd({ ...user, nickname, email, role, password });
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Добавление ссылки</h2>
                <div className='modal-table-form-main'>
                    <table className='modal-table-form'>
                        <tr>
                            <td>
                                <label>Имя:</label>
                            </td>
                            <td>
                                <input
                                    type="text"
                                    value={nickname}
                                    onChange={(e) => setNickname(e.target.value)}
                                />
                            </td>
                        </tr>
                        <tr>
                            <td>
                                <label>Email:</label>
                            </td>
                            <td>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </td>
                        </tr>
                        <tr>
                            <td>
                                <label>Пароль:</label>
                            </td>
                            <td>
                                <input
                                    type="text"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </td>
                        </tr>
                        <tr>
                            <td>
                                <label>Роль:</label>
                            </td>
                            <td>
                                <select value={role} onChange={(e) => setRole(e.target.value)}>
                                    <option value="Пользователь">Пользователь</option>
                                    <option value="Администратор">Администратор</option>
                                </select>
                            </td>
                        </tr>
                    </table>
                </div>
                <div className="modal-actions">
                    <button onClick={handleAdd}>Добавить</button>
                    <button onClick={onClose}>Отмена</button>
                </div>
            </div>
        </div >
    );
}

export default ModalAddUser;