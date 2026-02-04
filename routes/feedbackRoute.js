const express = require('express');
const feedbackRouter = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

feedbackRouter.get('/', async (req, res) => {
    try {
        const feedbacks = await prisma.feedback.findMany();
        res.json(feedbacks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

feedbackRouter.post('/addFeedback', async (req, res) => {
    const { nickname, email, question } = req.body;

    try {
        await prisma.feedback.create({
            data: {
                nickname,
                email,
                question,
            },
        });

        res.status(201).json({ message: "Добавлено успешно" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
})

feedbackRouter.delete('/:id', async (req, res) => {
    const id = parseInt(req.params.id);

    try {
        const deleted = await prisma.feedback.delete({
            where: { id },
        });
        res.send(deleted);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = feedbackRouter;