import React, { useEffect, useState } from "react";
import Loader from "../components/Loader";
import Table from "../components/Table";
import ModalEditingSocials from "../modals/ModalEditingSocials";
import ModalAddSocial from "../modals/ModalAddSocial";
import axios from "axios";

function Settings() {
    const [socials, setSocials] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingSocial, setEditingSocial] = useState(null);
    const [addSocial, setAddSocial] = useState(null);
    const columnsSocials = [
        { key: 'title', label: 'Название' },
        { key: 'href', label: 'Ссылка' },
        { key: 'image', label: 'Изображение' },
        { key: 'createdAt', label: 'Дата добавления' }
    ];
    const isEditAdd = true;

    useEffect(() => {
        fetch('http://localhost:5000/api/socials')
            .then(response => response.json())
            .then(data => {
                const updatedData = data.map(social => ({
                    ...social,
                    createdAt: new Date(social.createdAt).toLocaleString('ru-RU', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                    }),
                }));
                setSocials(updatedData);
                setIsLoading(false)
            })
            .catch(error => console.error('Ошибка при загрузке ссылок:', error));
    }, []);

    const handleEdit = (social) => {
        setEditingSocial(social);
    };

    const handleDelete = (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить ссылку?')) return;

        fetch(`http://localhost:5000/api/socials/${id}`, {
            method: 'DELETE',
        })
            .then(response => {
                if (!response.ok) throw new Error('Ошибка при удалении');
                setSocials(prevSocial => prevSocial.filter(social => social._id !== id));
            })
            .catch(error => console.error('Ошибка при удалении ссылки:', error));
    };

    const handleSave = (updatedSocial) => {
        fetch(`http://localhost:5000/api/socials/${updatedSocial.id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: updatedSocial.title,
                href: updatedSocial.href,
                image: updatedSocial.image,
            }),
        })
            .then(response => {
                if (!response.ok) throw new Error('Ошибка при редактировании');
                setSocials(prevSocials =>
                    prevSocials.map(social => (social._id === updatedSocial.id ? updatedSocial : social))
                );
                setEditingSocial(null);
            })
            .catch(error => console.error('Ошибка при редактировании пользователя:', error));
    };

    const handleAddSocial = async (newSocial)=>{
        let title = newSocial.title; 
        let href = newSocial.href;
        let image = newSocial.image;
        const social = {
            title,
            href,
            image
        };
        try{
            await axios.post('http://localhost:5000/api/socials/addSocials', social);
            setSocials(prevSocials => [...prevSocials, newSocial]);
            setAddSocial(null);
        }
        catch(err){
            console.error(err);
        }
    }

    const handleAdd = (social)=>{
        setAddSocial(social);
    }
    return (
        <div className="dashboard">
            <h2>Социальные сети</h2>
            {isLoading ? (
                <Loader />
            ) : (
                <Table columns={columnsSocials} data={socials} onEdit={handleEdit} onDelete={handleDelete} onAdd={handleAdd} isEditAdd={isEditAdd}/>

            )}
            {editingSocial && (
                <ModalEditingSocials
                    social={editingSocial}
                    onClose={() => setEditingSocial(null)}
                    onSave={handleSave}
                />
            )}
            {addSocial && (
                <ModalAddSocial
                    social={addSocial}
                    onClose={() => setAddSocial(null)}
                    onAdd={handleAddSocial}
                />
            )}
        </div>
    )
}

export default Settings;