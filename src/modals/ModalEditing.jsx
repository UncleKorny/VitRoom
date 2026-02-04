import React, { useState } from 'react';
import './Modal.css';

const ModalEditing = ({ user, onClose, onSave }) => {
    const [nickname, setNickname] = useState(user.nickname);
    const [email, setEmail] = useState(user.email);
    const [role, setRole] = useState(user.role);

    const handleSave = () => {
        onSave({ ...user, nickname, email, role });
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Редактирование пользователя</h2>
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
                    <button onClick={handleSave}>Сохранить</button>
                    <button onClick={onClose}>Отмена</button>
                </div>
            </div>
        </div>
    );
};

export default ModalEditing;
