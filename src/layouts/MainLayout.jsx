import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainPage from '../pages/MainPage'
import MainNavbar from '../components/MainNavbar';
import SignIn from '../pages/SignIn';
import SignUp from '../pages/SignUp';
import MainFooter from '../components/MainFooter';
import NotFound from '../components/NotFound';
import About from '../pages/About';
import Feedback from '../pages/Feedback';
import SelectRoleSignUp from '../pages/SelectRoleSignUp';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import Terms from '../pages/Terms';
import PrivacyPolicy from '../pages/PrivacyPolicy';

function MainLayout() {
    return (
        <>
            <MainNavbar />
            <Routes>
                <Route path="/" element={<MainPage />} />
                <Route path="/about" element={<About />} />
                <Route path="/feedback" element={<Feedback />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/signup-role" element={<SelectRoleSignUp />}/>
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
            <MainFooter />
        </>
    );
}

export default MainLayout;