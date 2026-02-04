import React, { useState } from 'react';
import './Modal.css';

const ModalEditingSocials = ({ social, onClose, onSave }) => {
    const [title, setTitle] = useState(social.title);
    const [href, setHref] = useState(social.href);
    const [image, setImage] = useState(social.image);

    const handleSave = () => {
        onSave({ ...social, title, href, image });
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>Редактирование ссылки</h2>
                <div className='modal-table-form-main'>
                    <table className='modal-table-form'>
                        <tr>
                            <td>
                                <label>Название:</label>
                            </td>
                            <td>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </td>
                        </tr>
                        <tr>
                            <td>
                            <label>Ссылка на страницу:</label>
                            </td>
                            <td>
                            <input
                            type="text"
                            value={href}
                            onChange={(e) => setHref(e.target.value)}
                        />
                            </td>
                        </tr>
                        <tr>
                            <td>
                            <label>Ссылка на изображение:</label>
                            </td>
                            <td>
                            <input
                            type="text"
                            value={image}
                            onChange={(e) => setImage(e.target.value)}
                        />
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

export default ModalEditingSocials;
