const express = require('express');
const multer = require('multer');
const submissionRouter = express.Router();
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken')
const iconv = require('iconv-lite');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/submissions/');
    },
    filename: (req, file, cb) => {
        const decodedName = iconv.decode(Buffer.from(file.originalname, 'latin1'), 'utf8');
        const safeName = decodedName.replace(/[^a-zA-Z0-9а-яА-ЯёЁ_.\s()-]/g, '_');

        const uniqueName = `${Date.now()}-${safeName}`;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

function generateCode(length = 6) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < length; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
}

submissionRouter.get('/:assignmentId', async (req, res) => {
    const assignmentId = parseInt(req.params.assignmentId);

    if (isNaN(assignmentId)) {
        return res.status(400).json({ error: 'Неверный ID задания' });
    }

    try {
        const submissions = await prisma.submission.findMany({
            where: {
                assignmentId: assignmentId,
            },
            include: {
                student: true,
                files: true,
            },
        });
        res.json(submissions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Что-то пошло не так' });
    }
});

submissionRouter.patch('/:id/assess', async (req, res) => {
    const submissionId = parseInt(req.params.id);
    const { grade, feedback } = req.body;
    if (isNaN(submissionId)) {
        return res.status(400).json({ error: 'Неверный ID решения' });
    }
    try {
        await prisma.submission.update({
            where: { id: submissionId },
            data: { grade: parseInt(grade), feedback }
        })
        res.json({ message: 'Отзыв успешно добавлен.' });
    }
    catch (err) {
        res.status(500).json({ error: 'Что-то пошло не так' });
    }
});

submissionRouter.post('/', upload.array('files'), async (req, res) => {
    try {
        const { assignmentId, studentId, content } = req.body;
        const files = req.files;

        const submission = await prisma.submission.create({
            data: {
                content,
                assignmentId: parseInt(assignmentId, 10),
                studentId: parseInt(studentId, 10),
            }
        });

        if (files && files.length > 0) {
            for (const file of files) {
                const fixedFileName = iconv.decode(Buffer.from(file.originalname, 'latin1'), 'utf8');
                await prisma.submissionFile.create({
                    data: {
                        path: file.path,
                        fileName: fixedFileName,
                        submissionId: submission.id,
                        type: file.mimetype,
                        size: file.size
                    }
                });
            }
        }

        res.status(201).json({ success: true, submission });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Ошибка при создании submission' });
    }
});

submissionRouter.get('/download/:id', async (req, res) => {
    try {
        const fileId = parseInt(req.params.id, 10);

        const file = await prisma.submissionFile.findUnique({
            where: { id: fileId }
        });

        if (!file) {
            return res.status(404).json({ message: 'Файл не найден' });
        }

        const absolutePath = path.resolve(file.path);
        
        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ message: 'Файл не существует на сервере' });
        }

        res.download(absolutePath, file.fileName);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Ошибка при скачивании файла' });
    }
});

submissionRouter.patch('/:id/resubmit', upload.array('files'), async (req, res) => {
    try {
        const submissionId = parseInt(req.params.id, 10);
        const files = req.files;

        if (isNaN(submissionId)) {
            return res.status(400).json({ error: 'Неверный ID решения' });
        }

        const existingSubmission = await prisma.submission.findUnique({
            where: { id: submissionId },
            include: { files: true }
        });

        if (!existingSubmission) {
            return res.status(404).json({ error: 'Решение не найдено' });
        }

        await prisma.submission.update({
            where: { id: submissionId },
            data: { grade: null, feedback: null }
        });

        for (const file of existingSubmission.files) {
            const absolutePath = path.resolve(file.path);
            if (fs.existsSync(absolutePath)) {
                fs.unlinkSync(absolutePath);
            }
            await prisma.submissionFile.delete({
                where: { id: file.id }
            });
        }

        if (files && files.length > 0) {
            for (const file of files) {
                const fixedFileName = iconv.decode(Buffer.from(file.originalname, 'latin1'), 'utf8');
                await prisma.submissionFile.create({
                    data: {
                        path: file.path,
                        fileName: fixedFileName,
                        submissionId: existingSubmission.id,
                        type: file.mimetype,
                        size: file.size
                    }
                });
            }
        }

        res.status(200).json({ success: true, message: 'Файлы успешно обновлены.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Ошибка при обновлении файлов.' });
    }
});

module.exports = submissionRouter;