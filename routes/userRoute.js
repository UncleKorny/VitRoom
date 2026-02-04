const express = require('express');
const userRouter = express.Router();
const jwt = require('jsonwebtoken')
const dotenv = require('dotenv');
const crypto = require('crypto');
const { google } = require('googleapis');
const { PrismaClient } = require('@prisma/client');
const session = require('express-session');
const multer = require('multer');
const path = require("path");
const fs = require("fs");
const iconv = require('iconv-lite');
const nodemailer = require('nodemailer');
dotenv.config();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URL = process.env.GOOGLE_REDIRECT_URL;
const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URL);
const SCOPES = ['https://www.googleapis.com/auth/userinfo.profile', 'https://www.googleapis.com/auth/userinfo.email'];

const avatarDir = "uploads/avatars";
if (!fs.existsSync(avatarDir)) {
    fs.mkdirSync(avatarDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, avatarDir);
    },
    filename: (req, file, cb) => {
        const decodedName = iconv.decode(Buffer.from(file.originalname, 'latin1'), 'utf8');
        const ext = path.extname(decodedName);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `avatar-${uniqueSuffix}${ext}`);
    }
});

const upload = multer({ storage });

userRouter.use(session({
    secret: 'your_secure_secret_key',
    resave: false,
    saveUninitialized: false,
}));

userRouter.get('/', async (req, res) => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

userRouter.patch('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    const { nickname, email, isAdmin } = req.body;

    try {
        const updatedUser = await prisma.user.update({
            where: { id },
            data: {
                nickname,
                email,
                isAdmin: isAdmin === 'Администратор',
            },
        });
        res.send(updatedUser);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

userRouter.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const deletedUser = await prisma.user.delete({ where: { id } });
        res.send(deletedUser);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

userRouter.post('/signin', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email: email } });
        if (!user) {
            return res.status(404).json({ message: 'Пользователь не найден' });
        }

        if (user.isBlocked) {
            return res.status(403).json({ message: 'Пользователь заблокирован' });
        }

        if (password != user.password) {
            return res.status(401).json({ message: 'Неверный пароль' });
        }

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });

        res.cookie('auth_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 3600000,
        });
        res.status(200).json({ message: 'Вход выполнен успешно!' });
    } catch (err) {
        res.status(500).json({ message: err.message });
        console.log(err);
    }
});

userRouter.post('/signup', async (req, res) => {
    const { nickname, email, password, role } = req.body;
    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Email уже используется.' });

        const avatarColors = ['#00897b', '#c2185b', '#ef6c00', '#1967d2'];
        const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

        await prisma.user.create({
            data: { nickname, email, password, avatarColor: randomColor, role: role.toUpperCase() },
        });
        res.status(201).json({ message: 'Регистрация прошла успешно!' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

userRouter.get('/profile', async (req, res) => {
    const token = req.cookies.auth_token;

    if (!token) {
        console.log("net tokena");
        return res.status(401).json({ message: 'Неавторизованный запрос' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await prisma.user.findUnique({ where: { id: decoded.id } });
        if (!user) return res.status(404).json({ message: 'Пользователь не найден' });

        return res.json({ id: user.id, nickname: user.nickname, email: user.email, isAdmin: user.isAdmin, avatarColor: user.avatarColor, role: user.role, profileImage: user.profileImage });
    } catch (err) {
        console.log(err);
        return res.status(401).json({ message: 'Неверный или истекший токен' });
    }
});

userRouter.post('/logout', (req, res) => {
    try {
        req.session.destroy();
        res.clearCookie('auth_token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
        });
        res.status(200).json({ message: 'Вы успешно вышли из аккаунта' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

userRouter.post('/addUser', async (req, res) => {
    const { nickname, email, password, role } = req.body;
    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Email уже используется.' });

        await prisma.user.create({
            data: {
                nickname,
                email,
                password,
                isAdmin: role === 'Администратор',
            },
        });
        res.status(201).json({ message: 'Регистрация прошла успешно!' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})

userRouter.put('/block/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const user = await prisma.user.update({
            where: { id },
            data: { isBlocked: true },
        });
        res.status(200).json({ message: 'Пользователь успешно заблокирован', user });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка на сервере', error });
    }
});

userRouter.put('/unblock/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const user = await prisma.user.update({
            where: { id },
            data: { isBlocked: false },
        });
        res.status(200).json({ message: 'Пользователь успешно разблокирован', user });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка на сервере', error });
    }
});

userRouter.patch('/:id/nickname', async (req, res) => {
    const id = parseInt(req.params.id);
    const { nickname } = req.body;

    if (!nickname || nickname.trim() === '') {
        return res.status(400).json({ message: 'Никнейм не может быть пустым.' });
    }

    try {
        const updatedUser = await prisma.user.update({
            where: { id },
            data: { nickname },
        });
        res.json({ message: 'Никнейм успешно обновлен.', user: updatedUser });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

userRouter.patch('/:id/password', async (req, res) => {
    const id = parseInt(req.params.id);
    const { password } = req.body;

    if (!password || password.length < 6) {
        return res.status(400).json({ message: 'Пароль должен быть не менее 6 символов.' });
    }

    try {
        await prisma.user.update({
            where: { id },
            data: { password },
        });
        res.json({ message: 'Пароль успешно обновлен.' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: err.message });
    }
});

userRouter.post('/avatar', upload.single("avatar"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "Файл не был загружен" });
        }

        const token = req.cookies.auth_token;
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const userId = payload.id;

        const avatarPath = `/uploads/avatars/${req.file.filename}`;

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { profileImage: avatarPath },
        });

        res.json(updatedUser);
    } catch (err) {
        console.error('Ошибка при обновлении аватарки:', err);
        res.status(500).json({ error: 'Не удалось обновить аватарку' });
    }
});

userRouter.post('/change-password', async (req, res) => {
    const { email, token, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ message: 'Пароль должен быть не менее 6 символов.' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.email !== email) {
            return res.status(401).json({ message: 'Неверный токен.' });
        }

        await prisma.user.update({
            where: { email },
            data: { password: newPassword },
        });

        res.json({ message: 'Пароль успешно изменен.' });
    } catch (err) {
        res.status(500).json({ message: 'Ошибка при изменении пароля.' });
    }
});

userRouter.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: 'Пользователь не найден' });
        }

        const resetToken = jwt.sign({ email: user.email }, JWT_SECRET, { expiresIn: '1h' });
        const resetLink = `http://localhost:3000/reset-password?token=${resetToken}&email=${user.email}`;

        const transporter = nodemailer.createTransport({
            service: 'Gmail',
            auth: {
                user: "themkornygame@gmail.com",
                pass: "aidp taar alou bazq",
            },
        });

        const mailOptions = {
            from: "themkornygame@gmail.com",
            name: "ВитРум",
            to: email,
            subject: 'Сброс пароля',
            text: `Вы запросили сброс пароля на сайте "ВитРум".\nПожалуйста, перейдите по следующей ссылке для сброса пароля:\n${resetLink}`,
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                return console.log('Ошибка при отправке электронной почты:', error);
            }
            console.log('Ссылка для сброса пароля отправлена:', info.response);
        });

        res.json({ message: 'Ссылка для сброса пароля отправлена на вашу электронную почту.' });
    } catch (err) {
        res.status(500).json({ message: 'Ошибка при генерации ссылки для сброса пароля.' });
    }
});

module.exports = userRouter;