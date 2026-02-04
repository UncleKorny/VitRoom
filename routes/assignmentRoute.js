const express = require('express');
const multer = require('multer');
const assignmentRouter = express.Router();
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken')
const iconv = require('iconv-lite');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/assignments/');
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

assignmentRouter.get('/:slug', async (req, res) => {
    const slug = req.params.slug;
    try {
        const course = await prisma.assignment.findUnique({ where: { slug: slug }, include: { submissions: true, files: true } });
        return res.status(201).json(course);
    }
    catch (err) {
        console.log(err);
    }
})

assignmentRouter.post('/', upload.array('files'), async (req, res) => {
    try {
        const { title, description, courseId } = req.body;
        const files = req.files;
        const dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
        const slug = generateCode(12);

        const assignment = await prisma.assignment.create({
            data: {
                slug,
                title,
                description,
                dueDate,
                groupId: parseInt(courseId, 10),
            }
        });

        if (files && files.length > 0) {
            for (const file of files) {
                const fixedFileName = iconv.decode(Buffer.from(file.originalname, 'latin1'), 'utf8');
                await prisma.assignmentFile.create({
                    data: {
                        path: file.path,
                        fileName: fixedFileName,
                        assignmentId: assignment.id,
                        type: file.mimetype,
                        size: file.size
                    }
                });
            }
        }

        res.status(201).json({ success: true, assignment });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Ошибка при создании задания' });
    }
});

assignmentRouter.get('/download/:id', async (req, res) => {
    try {
        const fileId = parseInt(req.params.id, 10);

        const file = await prisma.assignmentFile.findUnique({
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

assignmentRouter.delete('/:id', async (req, res) => {
    const assignmentId = parseInt(req.params.id, 10);

    if (isNaN(assignmentId)) {
        return res.status(400).json({ error: 'Некорректный ID' }); 
    }

    try {
        await prisma.submission.deleteMany({ where: { assignmentId: assignmentId } });
        await prisma.assignmentFile.deleteMany({ where: { assignmentId: assignmentId } })
        await prisma.assignment.delete({
            where: { id: assignmentId },
        });
        res.status(200).json({ message: 'Задание удалено' });
    } catch (error) {
        console.error('Ошибка при удалении задания:', error);
        res.status(500).json({ error: 'Ошибка сервера при удалении задания' });
    }
})

assignmentRouter.patch('/:id', upload.array('files'), async (req, res) => {
    const assignmentId = parseInt(req.params.id, 10);
    if (isNaN(assignmentId)) {
        return res.status(400).json({ error: 'Некорректный ID' });
    }
    try {
        const { title, description, dueDate } = req.body;
        const files = req.files;

        const updatedAssignment = await prisma.assignment.update({
            where: { id: assignmentId },
            data: {
                title,
                description,
                dueDate: dueDate ? new Date(dueDate) : null,
            },
        });

        if (files && files.length > 0) {
            const oldFiles = await prisma.assignmentFile.findMany({ where: { assignmentId } });
            for (const file of oldFiles) {
                const absolutePath = path.resolve(file.path);
                if (fs.existsSync(absolutePath)) {
                    fs.unlinkSync(absolutePath);
                }
                await prisma.assignmentFile.delete({ where: { id: file.id } });
            }
            for (const file of files) {
                const fixedFileName = iconv.decode(Buffer.from(file.originalname, 'latin1'), 'utf8');
                await prisma.assignmentFile.create({
                    data: {
                        path: file.path,
                        fileName: fixedFileName,
                        assignmentId: assignmentId,
                        type: file.mimetype,
                        size: file.size
                    }
                });
            }
        }
        res.status(200).json({ success: true, assignment: updatedAssignment });
    } catch (err) {
        console.error('Ошибка при обновлении задания:', err);
        res.status(500).json({ success: false, message: 'Ошибка при обновлении задания' });
    }
});

module.exports = assignmentRouter;