import './MainPage.css';
import { Link } from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import { BookOpen, Users, MessageCircle } from "lucide-react"
import logo from '../assets/logo_fullhd.png';

function MainPage() {
  const { user } = useAuth();
  return (
    <div className="homepage">
      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Образование будущего</h1>
          <p className="hero-description">
            Добро пожаловать в виртуальное пространство для обучения, где инновации встречаются с образованием
          </p>
          <div className="hero-buttons">
            {user ? (
              <Link to="/classes" className="btn-primary">
                Перейти к классам
              </Link>
            ) : (
              <Link to="/signup" className="btn-primary">
                Присоединиться
              </Link>
            )}
            <Link to="/about" className="btn-secondary">
              Узнать больше
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img src={logo} alt="Образование будущего" className="hero-illustration" />
        </div>
      </div>

      <div className="section-title">
        <h2>Наши преимущества</h2>
        <p>Почему тысячи студентов выбирают нашу платформу</p>
      </div>

      <div className="features">
        <div className="feature-item">
          <div className="feature-icon">
            <BookOpen size={32} />
          </div>
          <h3>Виртуальные классы</h3>
          <p>Интерактивные классы для преподавателей и студентов с современными инструментами обучения.</p>
        </div>

        <div className="feature-item">
          <div className="feature-icon">
            <Users size={32} />
          </div>
          <h3>Управление курсами</h3>
          <p>Простая организация и управление курсами с интуитивно понятным интерфейсом.</p>
        </div>

        <div className="feature-item">
          <div className="feature-icon">
            <MessageCircle size={32} />
          </div>
          <h3>Поддержка студентов</h3>
          <p>Инструменты для обратной связи и поддержки, доступные 24/7 для всех пользователей.</p>
        </div>
      </div>

      <div className="cta-section">
        <div className="cta-content">
          <h2>Готовы начать свой путь к знаниям?</h2>
          <p>Присоединяйтесь к тысячам студентов, которые уже используют нашу платформу</p>
          <Link to="/signup" className="btn-primary">
            Начать бесплатно
          </Link>
        </div>
      </div>
    </div>
  );
}

export default MainPage;