const express = require('express');
const testRouter = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
function generateCode(length = 6) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < length; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
}
testRouter.get('/', async (req, res) => {
    const tests = await prisma.test.findMany();
    res.json(tests);
});

testRouter.get('/getCourseTests/:courseId', async (req, res) => {
    try {
        const { courseId } = req.params;
        const tests = await prisma.test.findMany({
            where: { courseId: parseInt(courseId) },
            include: {
                questions: {
                    include: {
                        options: true
                    }
                }
            }
        });

        if (tests.length === 0) {
            return res.status(404).json({ error: 'Тесты для данного курса не найдены' });
        }

        res.json(tests);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении тестов' });
    }
});


testRouter.get('/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        const test = await prisma.test.findUnique({
            where: { slug },
            include: {
                questions: {
                    include: {
                        options: true
                    }
                }
            }
        });

        if (!test) {
            return res.status(404).json({ error: 'Тест не найден' });
        }

        res.json(test);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении теста' });
    }
});

testRouter.post('/create', async (req, res) => {
    try {
        const { title, description, groupId, questions } = req.body;
        let slug;
        let isUniqueSlug = false;
        while (!isUniqueSlug) {
            slug = generateCode(12);
            const existingSlug = await prisma.course.findUnique({ where: { slug } });
            if (!existingSlug) isUniqueSlug = true;
        }
        const test = await prisma.test.create({
            data: {
                slug,
                title,
                description,
                groupId,
                questions: {
                    create: questions.map(q => ({
                        text: q.text,
                        type: q.type,
                        correctAnswer: q.correctAnswer,
                        options: {
                            create: q.options.map(opt => ({
                                value: opt.value
                            }))
                        }
                    }))
                }
            },
            include: {
                questions: {
                    include: {
                        options: true
                    }
                }
            }
        });

        res.status(201).json(test);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при создании теста' });
    }
});

testRouter.post('/:testId/submit', async (req, res) => {
    try {
        const { testId } = req.params;
        const { studentId, answers } = req.body;

        const test = await prisma.test.findUnique({
            where: { id: parseInt(testId) },
            include: { questions: true }
        });

        if (!test) {
            return res.status(404).json({ error: 'Тест не найден' });
        }
        const submission = await prisma.testSubmission.create({
            data: {
                userId: studentId,
                testId: parseInt(testId),
            }
        });
        const questionIds = test.questions.map(q => q.id);
        const missingAnswers = questionIds.filter(qId => !answers[qId]);

        if (missingAnswers.length > 0) {
            return res.status(400).json({ error: 'Не все вопросы имеют ответы', missingQuestions: missingAnswers });
        }

        const userAnswers = await Promise.all(
            Object.entries(answers).map(async ([questionId, answer]) => {
                return await prisma.userAnswer.create({
                    data: {
                        answer,
                        userId: studentId,
                        questionId: parseInt(questionId),
                        submissionId: submission.id
                    }
                });
            })
        );

        let correctCount = 0;
        test.questions.forEach(q => {
            const studentAnswer = answers[q.id];
            if (studentAnswer?.trim().toLowerCase() === q.correctAnswer?.trim().toLowerCase()) {
                correctCount++;
            }
        });

        res.status(201).json({
            message: 'Ответы успешно сохранены',
            correctAnswers: correctCount,
            totalQuestions: test.questions.length,
            userAnswers
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при сохранении ответов' });
    }
});

testRouter.get('/:testId/completed/:studentId', async (req, res) => {
    try {
        const { testId, studentId } = req.params;

        const userAnswers = await prisma.userAnswer.findMany({
            where: {
                question: {
                    testId: parseInt(testId)
                },
                userId: parseInt(studentId)
            }
        });

        if (userAnswers.length > 0) {
            return res.status(200).json({ completed: true });
        } else {
            return res.status(200).json({ completed: false });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при проверке статуса теста' });
    }
});

testRouter.get('/answers/:testId', async (req, res) => {
    try {
        const { testId } = req.params;

        const userAnswers = await prisma.userAnswer.findMany({
            where: {
                question: {
                    testId: parseInt(testId)
                }
            },
            include: {
                question: {
                    select: {
                        id: true,
                        text: true,
                        correctAnswer: true
                    }
                },
                user: {
                    select: {
                        nickname: true,
                        id: true
                    }
                }
            }
        });

        res.json({ userAnswers });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении ответов пользователя' });
    }
});

testRouter.get('/:testId/submissions', async (req, res) => {
    try {
        const { testId } = req.params;

        const submissions = await prisma.testSubmission.findMany({
            where: {
                testId: parseInt(testId),
            },
            include: {
                answers: {
                    include: {
                        question: true,
                        user: true
                    }
                },
                user: true
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.json(submissions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении ответов пользователя' });
    }
});

testRouter.get('/:testId/submissions/:submissionId', async (req, res) => {
    try {
        const { testId, submissionId } = req.params;
        const submission = await prisma.testSubmission.findUnique({
            where: { id: parseInt(submissionId) },
            include: {
                answers: {
                    include: {
                        question: true,
                        submission: true
                    }
                },
                user: true,
                test: {
                    include: {
                        questions: {
                            include: { options: true }
                        }
                    }
                }
            }
        });
        res.json(submission);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при получении решения пользователя' });
    }
});

testRouter.patch('/submissions/:submissionId/assess', async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { grade, feedback } = req.body;
        const submission = await prisma.testSubmission.update({
            where: { id: parseInt(submissionId) },
            data: { grade, comment:feedback }
        });
        res.json(submission);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при оценке решения пользователя' });
    }
});

testRouter.patch('/:testId/edit', async (req, res) => {
    try {
        const { testId } = req.params;
        const { title, description, dueDate } = req.body;
        if (!title || !description) {
            return res.status(400).json({ error: 'Необходимо указать название и описание.' });
        }
        const updatedTest = await prisma.test.update({
            where: { id: parseInt(testId) },
            data: { 
                title, 
                description, 
                dueDate: dueDate ? new Date(dueDate) : null 
            }
        });
        res.json({ message: 'Тест успешно обновлен', test: updatedTest });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при обновлении теста' });
    }
});

testRouter.delete('/:testId', async (req, res) => {
    try {
        const { testId } = req.params;
        const id = parseInt(testId);
        await prisma.$transaction(async (prisma) => {
            
            await prisma.userAnswer.deleteMany({
                where: {
                    question: {
                        testId: id
                    }
                }
            });
            await prisma.testSubmission.deleteMany({
                where: {
                    testId: id
                }
            });
            await prisma.option.deleteMany({
                where: {
                    question: {
                        testId: id
                    }
                }
            });
            await prisma.question.deleteMany({
                where: {
                    testId: id
                }
            });
            await prisma.test.delete({
                where: { id }
            });
        });
        res.json({ message: 'Тест и все связанные данные успешно удалены' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Ошибка при удалении теста' });
    }
});

module.exports = testRouter;
