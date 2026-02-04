import './Table.css';

const Table = ({ columns, data, onEdit, onDelete, onAdd, isEditAdd, isBlock, onBlock, isUnBlock, onUnBlock }) => {
    const getNestedValue = (obj, path) => {
        return path.split('.').reduce((acc, part) => acc?.[part], obj);
    };
    return (
        <div className="table-container">
            <table className="table">
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th key={col.key}>{col.label}</th>
                        ))}

                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, index) => (
                        <tr key={index}>
                            {columns.map((col) => (
                                <td key={col.key}>{getNestedValue(row, col.key)}</td>
                            ))}
                            <td>
                                {isUnBlock && (
                                    <button className='tbl-btn' onClick={() => onUnBlock(row._id)}>Разблокировать</button>
                                )}
                                {isEditAdd && (
                                    <button className='tbl-btn' onClick={() => onEdit(row)}>Редактировать</button>
                                )}
                                <button className='tbl-btn' onClick={() => onDelete(row._id)}>Удалить</button>
                                {isBlock && (
                                    <button className='btn-block' onClick={() => onBlock(row._id)}>Заблокировать</button>
                                )}
                            </td>
                        </tr>
                    ))}
                    {
                        isEditAdd && (
                            <tr>
                                {columns.map((col) => (
                                    <td key={col.key}>...</td>
                                ))}
                                <td>
                                    <button className='tbl-btn add-btn' onClick={onAdd}>Добавить</button>
                                </td>
                            </tr>
                        )
                    }
                </tbody>
            </table>
        </div>
    );
};

export default Table;
