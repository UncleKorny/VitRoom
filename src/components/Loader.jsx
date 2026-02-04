import React from "react";
import './Loader.css';
import { Loader2 } from 'lucide-react';
function Loader() {
    return (
        <div className="loader-container">
            <Loader2 className="loader-spinner" size={32} />
            <p className="loader-text">Загрузка...</p>
        </div>
    );
}

export default Loader;