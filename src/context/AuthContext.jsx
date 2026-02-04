import React, { createContext, useContext, useState, useEffect } from "react";
import axios from 'axios';
axios.defaults.withCredentials = true;

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(undefined);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const { data } = await axios.get('http://localhost:5000/api/users/profile', {
                    withCredentials: true
                });
                setUser(data);
            } catch (error) {
                console.error('Ошибка получения профиля:', error.message);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    const login = (userData) => {
        setUser(userData);
    };

    const logout = async () => {
        try {
            await axios.post("http://localhost:5000/api/users/logout", {}, { withCredentials: true });
            setUser(null);
            window.location.replace("/");
        } catch (err) {
            console.error("Ошибка при выходе из аккаунта:", err);
            alert("Произошла ошибка при выходе из аккаунта. Попробуйте позже.");
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);