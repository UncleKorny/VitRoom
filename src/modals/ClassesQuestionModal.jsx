import { useState } from 'react';

function ClassesQuestionModal({ onSave, onClose, isOpen }) {
    const [text, setText] = useState('');
    const [options, setOptions] = useState([{ value: '', isCorrect: false }]);

    const addOption = () => setOptions([...options, { value: '', isCorrect: false }]);
    const updateOption = (idx, value) => {
        const newOptions = [...options];
        newOptions[idx].value = value;
        setOptions(newOptions);
    };
    const toggleCorrect = (idx) => {
        const newOptions = options.map((opt, i) => ({
            ...opt,
            isCorrect: i === idx // только один правильный
        }));
        setOptions(newOptions);
    };

    const handleSave = () => {
        if (text && options.some(opt => opt.value)) {
            onSave({ text, options });
        }
    };

    return (
        <div className={`classes-modal-backdrop ${isOpen ? "show" : ""}`} onClick={onClose}>
            <div className={`classes-modal-content ${isOpen ? "show" : ""}`} onClick={(e) => e.stopPropagation()}>
                <button className="classes-modal-close-btn" onClick={onClose}>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 1L13 13M1 13L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </button>
                <div className="classes-create-class-form">
                    <h2>Добавить вопрос</h2>
                    <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Текст вопроса"
                        style={{padding: '14px 16px'}}
                    />
                    <div>
                        {options.map((opt, idx) => (
                            <div key={idx} className="option-row" style={{ marginTop: '10px' }}>
                                <input
                                    type="text"
                                    value={opt.value}
                                    onChange={e => updateOption(idx, e.target.value)}
                                    placeholder={`Вариант ${idx + 1}`}
                                    style={{ width: '87%' }}
                                />
                                <input
                                    type="radio"
                                    checked={opt.isCorrect}
                                    onChange={() => toggleCorrect(idx)}
                                    title="Правильный ответ"
                                />
                            </div>
                        ))}
                        <button onClick={addOption} style={{ marginTop: '10px' }}>+ Вариант</button>
                    </div>
                    <div className="modal-actions">
                        <button onClick={handleSave}>Сохранить</button>
                        <button onClick={onClose}>Отмена</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ClassesQuestionModal;
