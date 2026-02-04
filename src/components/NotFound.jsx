import React from "react";

function NotFound() {
    return (
        <div className="homepage" style={{backgroundColor: 'transparent'}}>
            <div className="notfound-hero">
                <h1 style={{fontSize: '100px'}}>404</h1>
                <p style={{fontSize: '40px'}}>Страница не найдена</p>
            </div>
        </div>
    );
}

export default NotFound;