"use client"

import { useEffect, useRef, useState } from "react"
import { useAuth } from "../context/AuthContext"
import "./ClassesSettings.css"
import { useCourse } from "../context/CourseContext"
import axios from "axios"
import { Upload, X } from "lucide-react"

export default function ClassesSettings() {
  const { user } = useAuth()
  const [nickname, setNickname] = useState(user.nickname)
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [avatarColor, setAvatarColor] = useState(user.avatarColor || "#2563eb")
  const [isSaving, setIsSaving] = useState(false)
  const [feedback, setFeedback] = useState({ message: "", type: "" })
  const [avatarImage, setAvatarImage] = useState(user.avatarImage);
  const avatarInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false)
  const { setCurrentCourse, setCurrentAssignment } = useCourse();

  useEffect(() => {
    setCurrentAssignment(null);
    setCurrentCourse(null);
  }, [])

  const handleNicknameChange = async () => {
    if (!nickname.trim()) {
      setFeedback({ message: "Никнейм не может быть пустым", type: "error" })
      return
    }

    setIsSaving(true)
    try {
      const response = await axios.patch(`http://localhost:5000/api/users/${user.id}/nickname`, { nickname });
      await new Promise((resolve) => setTimeout(resolve, 800))
      user.nickname = response.data.user.nickname;
      setFeedback({ message: "Никнейм успешно обновлен", type: "success" })
    } catch (error) {
      console.log(error);
      setFeedback({ message: "Ошибка при обновлении никнейма", type: "error" })
    } finally {
      setIsSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (!newPassword) {
      setFeedback({ message: "Введите новый пароль", type: "error" })
      return
    }

    if (newPassword !== confirmPassword) {
      setFeedback({ message: "Пароли не совпадают", type: "error" })
      return
    }

    setIsSaving(true)
    try {
      const response = await axios.patch(`http://localhost:5000/api/users/${user.id}/password`, { password: newPassword });
      await new Promise((resolve) => setTimeout(resolve, 800))
      setFeedback({ message: "Пароль успешно обновлен", type: "success" })
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      console.log(error);
      setFeedback({ message: "Ошибка при обновлении пароля", type: "error" })
    } finally {
      setIsSaving(false)
    }
  }
  const handleChangeAvatar = async () => {
    setIsSaving(true)
    try {
      const formData = new FormData();
      formData.append("avatar", avatarImage);
      await axios.post("http://localhost:5000/api/users/avatar", formData, {
        withCredentials: true,
        headers: {
          "Content-Type": "multipart/form-data",
        }});
      await new Promise((resolve) => setTimeout(resolve, 800))
      setFeedback({ message: "Аватар успешно изменён", type: "success" })
      setAvatarImage(null);
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Ошибка при обновлении аватарки:", error);
    }
    finally{
      setIsSaving(false)
    }
  };
  return (
    <div className="settings-container">
      <div className="settings-header">
        <h1>Настройки профиля</h1>
        <p className="settings-subtitle">Управление вашим аккаунтом и персональными настройками</p>
      </div>

      {feedback.message && <div className={`feedback-message ${feedback.type}`}>{feedback.message}</div>}

      <div className="settings-card">
        <div className="settings-section">
          <div className="section-header">
            <h2>Личная информация</h2>
            <p>Обновите ваши личные данные</p>
          </div>

          <div className="classes-form-group">
            <label htmlFor="nickname">ФИО</label>
            <div className="input-group">
              <input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Введите никнейм"
              />
              <button className="btn-save" onClick={handleNicknameChange} disabled={isSaving}>
                {isSaving ? "Сохранение..." : "Сохранить"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-section">
          <div className="section-header">
            <h2>Безопасность</h2>
            <p>Управление паролем и безопасностью аккаунта</p>
          </div>

          <div className="classes-form-group">
            <label htmlFor="newPassword">Новый пароль</label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Введите новый пароль"
            />
          </div>

          <div className="classes-form-group">
            <label htmlFor="confirmPassword">Подтвердите пароль</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Подтвердите новый пароль"
            />
          </div>

          <button className="btn-primary" onClick={handleChangePassword} disabled={isSaving}>
            {isSaving ? "Обновление..." : "Обновить пароль"}
          </button>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-section">
          <div className="section-header">
            <h2>Персонализация</h2>
            <p>Настройте внешний вид вашего профиля</p>
          </div>
          <div className="classes-form-group mt-6">
            <label htmlFor="avatarUpload" className="mb-3 block">
              Изменить аватарку
            </label>
            <div className='classes-settings-add-avatar'>
              <input
                type='file'
                ref={avatarInputRef}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    setAvatarImage(file);
                  }
                }}
              />
            </div>
          </div>
          <button className="btn-primary mt-6" onClick={handleChangeAvatar} disabled={isSaving}>{isSaving ? "Сохранение..." : "Сохранить изменения"}</button>
        </div>
      </div>
    </div>
  )
}
