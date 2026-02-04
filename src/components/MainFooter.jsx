import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Mail, Phone, MapPin } from "lucide-react"
function MainFooter() {
    const [socials, setSocials] = useState(null);
    const [year] = useState(new Date().getFullYear())
    useEffect(() => {
        const fetchData = async () => {
            const response = await axios.get('http://localhost:5000/api/socials');
            setSocials(response.data);
        }
        fetchData();
    }, [])
    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-section">
                    <h3 className="footer-title">ВитРум</h3>
                    <p className="footer-description">
                        Образовательная платформа будущего, где инновации встречаются с образованием.
                    </p>
                    <div className="footer-socials">
                        {socials?.map((social) => (
                            <Link
                                to={social.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="social-icon"
                                key={social.title}
                                title={social.title}
                            >
                                <img src={social.image || "/placeholder.svg"} alt={social.title} />
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="footer-section">
                    <h3 className="footer-title">Навигация</h3>
                    <ul className="footer-links">
                        <li>
                            <Link to="/">Главная</Link>
                        </li>
                        <li>
                            <Link to="/about">О нас</Link>
                        </li>
                        <li>
                            <Link to="/feedback">Связаться с нами</Link>
                        </li>
                    </ul>
                </div>

                <div className="footer-section">
                    <h3 className="footer-title">Контакты</h3>
                    <ul className="footer-contact">
                        <li>
                            <Mail size={16} />
                            <span>vitgtk@belstu.by</span>
                        </li>
                        <li>
                            <Phone size={16} />
                            <span>8(0212)36-17-07</span>
                        </li>
                        <li>
                            <MapPin size={16} />
                            <span>г.Витебск, ул.Гагарина 41, 210017</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <p>&copy; {year} ВитРум. Все права защищены.</p>
                <div className="footer-legal">
                    <Link to="/terms">Условия использования</Link>
                    <Link to="/privacy">Политика конфиденциальности</Link>
                </div>
            </div>
        </footer>
    );
}

export default MainFooter;