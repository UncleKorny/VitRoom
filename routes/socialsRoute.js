const express = require('express');
const socialsRouter = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();


socialsRouter.get('/', async (req,res)=>{
    try {
        const socials = await prisma.social.findMany();
        res.json(socials);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

socialsRouter.post('/addSocials', async (req,res)=>{
    const { title, href, image } = req.body;
    try {
        const existing = await prisma.social.findUnique({
            where: { href },
        });

        if (existing) {
            return res.status(400).json({ message: "Данная социальная сеть уже добавлена." });
        }

        await prisma.social.create({
            data: { title, href, image },
        });

        res.status(201).json({ message: "Добавлено успешно" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

socialsRouter.delete('/:id', async (req,res)=>{
    const id = parseInt(req.params.id);

    try {
        const deleted = await prisma.social.delete({
            where: { id },
        });
        res.send(deleted);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

socialsRouter.patch('/:id', async(req,res)=>{
    const id = parseInt(req.params.id);
    const { title, href, image } = req.body;

    try {
        const updated = await prisma.social.update({
            where: { id },
            data: {
                title,
                href,
                image,
            },
        });

        res.send(updated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});



module.exports = socialsRouter;