const express = require('express');
const courseRouter = express.Router();
const jwt = require('jsonwebtoken')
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

courseRouter.get('/getAllCourses', async (req, res) => {
  try {
    const courses = await prisma.course.findMany({ include: { teacher: true } });
    res.json(courses);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
});

courseRouter.get('/', async (req, res) => {
  try {
    const token = req.cookies.auth_token;
    if (!token) {
      return res.status(401).json({ error: 'Токен не найден' });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const userId = payload.id;

    const courses = await prisma.course.findMany({
      where: {
        OR: [
          { teacherId: userId },
          {
            groups: {
              some: {
                students: {
                  some: {
                    studentId: userId
                  }
                }
              }
            }
          }
        ]
      },
      include: {
        teacher: true,
        groups: {
          include: {
            students: {
              include: { student: true }
            },
            assignments: true,
            tests: true
          }
        }
      }
    });

    res.json(courses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при получении курсов' });
  }
});


courseRouter.get('/:id', async (req, res) => {
  const slug = req.params.id;
  try {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        teacher: true,
        groups: {
          include: {
            students: {
              include: { student: true }
            },
            assignments: true,
            tests: true
          }
        }
      }
    });

    if (!course) {
      return res.status(404).json({ error: 'Курс не найден' });
    }

    return res.status(200).json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при получении курса' });
  }
});


courseRouter.get('/course/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        teacher: true,
        groups: {
          include: {
            students: {
              include: { student: true }
            },
            assignments: true,
            tests: true
          }
        }
      }
    });

    if (!course) {
      return res.status(404).json({ error: 'Курс не найден' });
    }

    return res.status(200).json(course);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при получении курса' });
  }
});

courseRouter.get('/groups/by-student', async (req, res) => {
  try {
    const token = req.cookies.auth_token;
    if (!token) {
      return res.status(401).json({ error: 'Токен не найден' });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const userId = payload.id;

    const groups = await prisma.courseGroup.findMany({
      where: {
        students: {
          some: {
            studentId: userId
          }
        }
      },
      include: {
        course: {
          include: {
            teacher: true
          }
        },
        students: {
          include: {
            student: true
          }
        },
        assignments: true,
        tests: true
      }
    });
    res.json(groups);
  } catch (err) {
    console.error('Ошибка при получении групп:', err);
    res.status(500).json({ error: 'Ошибка сервера при получении групп' });
  }
});

courseRouter.get('/group/:slug', async (req, res) => {
  const { slug } = req.params;
  try {
    const group = await prisma.courseGroup.findUnique({
      where: { slug },
      include: {
        course: {
          include: {
            teacher: true
          }
        },
        students: {
          include: {
            student: true
          }
        },
        posts: {include: {comments: {include: {author: true}}, author: true}},
        assignments: true,
        tests: true
      }
    });
    if (!group) {
      return res.status(404).json({ error: 'Группа не найдена' });
    }

    return res.status(200).json(group);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка при получении группы' });
  }
});

courseRouter.get('/:slug/groups', async (req, res) => {
  const { slug } = req.params;
  try {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        groups: {
          include: {
            students: {
              include: { student: true }
            },
            assignments: true,
            tests: true
          }
        },
        teacher: true
      }
    });

    if (!course) {
      return res.status(404).json({ error: 'Курс не найден' });
    }

    const groupsWithMemberCount = course.groups.map(group => ({
      ...group,
      memberCount: group.students.length
    }));

    res.json({
      courseId: course.id,
      courseTitle: course.title,
      teacher: course.teacher,
      groups: groupsWithMemberCount
    });
  } catch (error) {
    console.error('Ошибка при получении групп курса:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

courseRouter.get('/resolve/:slug', async (req, res) => {
  const { slug } = req.params;

  try {
    const course = await prisma.course.findUnique({ where: { slug } });
    if (course) {
      return res.json({ type: 'course', id: course.id, slug: course.slug });
    }

    const group = await prisma.courseGroup.findUnique({
      where: { slug },
      include: { course: true }
    });
    if (group) {
      return res.json({ type: 'group', id: group.id, slug: group.slug, courseId: group.course.id });
    }

    return res.status(404).json({ error: 'Курс или группа не найдены' });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка при разрешении slug' });
  }
});

courseRouter.get('/groups/id/:id', async (req, res) => {
  const groupId = parseInt(req.params.id);

  if (isNaN(groupId)) {
    return res.status(400).json({ error: 'Некорректный ID группы' });
  }

  try {
    const group = await prisma.courseGroup.findUnique({
      where: { id: groupId },
      include: {
        course: {
          include: {
            teacher: true
          }
        },
        students: {
          include: {
            student: true
          }
        },
        assignments: true,
        tests: true
      }
    });

    if (!group) {
      return res.status(404).json({ error: 'Группа не найдена' });
    }

    res.status(200).json(group);
  } catch (error) {
    console.error('Ошибка при получении группы по ID:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});


courseRouter.post('/:id/groups', async (req, res) => {
  const { name, description } = req.body;
  const courseId = parseInt(req.params.id, 10);

  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'Invalid course ID' });
  }

  try {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return res.status(404).json({ error: 'Курс не найден' });
    }
    const inviteCode = generateCode();
    const slug = generateCode(12);
    const existingSlug = await prisma.courseGroup.findUnique({ where: { slug } });
    if (existingSlug) {
      return res.status(400).json({ error: 'Slug уже используется' });
    }

    const group = await prisma.courseGroup.create({
      data: {
        name,
        description,
        courseId,
        slug,
        inviteCode
      }
    });

    res.status(201).json(group);
  } catch (error) {
    console.error('Ошибка при создании группы:', error);
    res.status(500).json({ error: 'Ошибка сервера при создании группы' });
  }
});

courseRouter.post('/addCourse', async (req, res) => {
  const { title, teacherId } = req.body;

  try {
    let slug, isUniqueSlug = false;
    while (!isUniqueSlug) {
      slug = generateCode(12);
      const existingSlug = await prisma.course.findUnique({ where: { slug } });
      if (!existingSlug) isUniqueSlug = true;
    }

    const course = await prisma.course.create({
      data: {
        slug,
        title,
        teacherId
      }
    });

    let slugGroup, isUniqueSlugGroup = false;
    while (!isUniqueSlugGroup) {
      slugGroup = generateCode(12);
      const existingSlugGroup = await prisma.courseGroup.findUnique({ where: { slug: slugGroup } });
      if (!existingSlugGroup) isUniqueSlugGroup = true;
    }

    const defaultGroupCode = generateCode();
    await prisma.courseGroup.create({
      data: {
        name: 'Группа 1',
        courseId: course.id,
        inviteCode: defaultGroupCode,
        slug: slugGroup
      }
    });

    res.status(201).json(course);
  } catch (error) {
    console.error('Ошибка при создании курса:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании курса' });
  }
});


courseRouter.post('/joinCourse', async (req, res) => {
  const { inviteCode, userId } = req.body;

  if (!inviteCode || !userId) {
    return res.status(400).json({ message: 'inviteCode и userId обязательны' });
  }

  try {
    const group = await prisma.courseGroup.findUnique({
      where: { inviteCode },
      include: {
        course: true,
        students: {
          where: {
            studentId: userId
          }
        }
      }
    });

    if (!group) {
      return res.status(404).json({ message: 'Группа с таким кодом не найдена' });
    }

    if (group.students.length > 0) {
      return res.status(400).json({ message: 'Вы уже записаны в эту группу' });
    }

    await prisma.courseGroupStudent.create({
      data: {
        studentId: userId,
        groupId: group.id
      }
    });

    res.status(200).json({
      message: 'Вы успешно присоединились к группе',
      courseId: group.course.id,
      groupId: group.id
    });
  } catch (error) {
    console.error('Ошибка при присоединении к группе:', error);
    res.status(500).json({ message: 'Внутренняя ошибка сервера' });
  }
});


courseRouter.patch('/:id/archive', async (req, res) => {
  const courseId = parseInt(req.params.id, 10);

  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'Invalid course ID' });
  }

  try {
    const updatedCourse = await prisma.course.update({
      where: {
        id: courseId,
      },
      data: {
        isArchived: true,
      },
    });
    res.json({
      message: 'Курс успешно архивирован',
      course: updatedCourse,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

courseRouter.patch('/:id/removeArchive', async (req, res) => {
  const courseId = parseInt(req.params.id, 10);

  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'Invalid course ID' });
  }

  try {
    const updatedCourse = await prisma.course.update({
      where: {
        id: courseId,
      },
      data: {
        isArchived: false,
      },
    });
    res.json({
      message: 'Курс успешно разархивирован',
      course: updatedCourse,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

courseRouter.patch('/:id/edit', async (req, res) => {
  const courseId = parseInt(req.params.id, 10);
  const { title, description } = req.body;

  if (isNaN(courseId)) {
    return res.status(400).json({ error: 'Invalid course ID' });
  }

  if (!title || !description) {
    return res.status(400).json({ error: 'Title and description are required' });
  }

  try {
    const updatedCourse = await prisma.course.update({
      where: {
        id: courseId,
      },
      data: {
        title,
        description,
      },
    });
    res.json({
      message: 'Курс успешно обновлен',
      course: updatedCourse,
    });
  } catch (error) {
    res.status(500).json({ error: 'Something went wrong' });
  }
});

courseRouter.delete('/:groupId/leave', async (req, res) => {
  const { groupId } = req.params;

  try {
    const token = req.cookies.auth_token;
    if (!token) {
      return res.status(401).json({ error: 'Нет токена авторизации' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const studentId = payload.id;

    const groupIdInt = parseInt(groupId);

    const existingEntry = await prisma.courseGroupStudent.findFirst({
      where: {
        groupId: groupIdInt,
        studentId: studentId
      }
    });

    if (!existingEntry) {
      return res.status(404).json({ error: 'Вы не состоите в данной группе' });
    }

    await prisma.$transaction(async (prisma) => {
      await prisma.submissionFile.deleteMany({
        where: {
          submission: {
            studentId: studentId,
            assignment: {
              groupId: groupIdInt
            }
          }
        }
      });

      await prisma.submission.deleteMany({
        where: {
          studentId: studentId,
          assignment: {
            groupId: groupIdInt
          }
        }
      });

      await prisma.userAnswer.deleteMany({
        where: {
          userId: studentId,
          submission: {
            test: {
              groupId: groupIdInt
            }
          }
        }
      });

      await prisma.testSubmission.deleteMany({
        where: {
          userId: studentId,
          test: {
            groupId: groupIdInt
          }
        }
      });

      await prisma.courseGroupStudent.delete({
        where: {
          id: existingEntry.id
        }
      });
    });

    return res.status(200).json({ message: 'Вы успешно вышли из группы и все связанные данные были удалены' });

  } catch (error) {
    console.error('Ошибка при выходе из группы:', error);
    return res.status(500).json({ error: 'Ошибка сервера при выходе из группы' });
  }
});

courseRouter.delete('/groups/:groupId', async (req, res) => {
  const { groupId } = req.params;

  try {
    const groupIdInt = parseInt(groupId);

    const group = await prisma.courseGroup.findUnique({
      where: { id: groupIdInt },
    });

    if (!group) {
      return res.status(404).json({ error: 'Группа не найдена' });
    }

    await prisma.$transaction(async (prisma) => {
      await prisma.submissionFile.deleteMany({
        where: {
          submission: {
            assignment: {
              groupId: groupIdInt,
            },
          },
        },
      });

      await prisma.submission.deleteMany({
        where: {
          assignment: {
            groupId: groupIdInt,
          },
        },
      });

      await prisma.userAnswer.deleteMany({
        where: {
          submission: {
            test: {
              groupId: groupIdInt,
            },
          },
        },
      });

      await prisma.testSubmission.deleteMany({
        where: {
          test: {
            groupId: groupIdInt,
          },
        },
      });

      await prisma.question.deleteMany({
        where: {
          test: {
            groupId: groupIdInt,
          },
        },
      });

      await prisma.test.deleteMany({
        where: {
          groupId: groupIdInt,
        },
      });

      await prisma.assignment.deleteMany({
        where: {
          groupId: groupIdInt,
        },
      });

      await prisma.courseGroupStudent.deleteMany({
        where: {
          groupId: groupIdInt,
        },
      });

      await prisma.courseGroup.delete({
        where: {
          id: groupIdInt,
        },
      });
    });

    return res.status(200).json({ message: 'Группа и все связанные данные успешно удалены' });

  } catch (error) {
    console.error('Ошибка при удалении группы:', error);
    return res.status(500).json({ error: 'Ошибка сервера при удалении группы' });
  }
});

courseRouter.put('/groups/:groupId', async (req, res) => {
  const { groupId } = req.params;
  const { name, description } = req.body;

  try {
    const groupIdInt = parseInt(groupId);

    const existingGroup = await prisma.courseGroup.findUnique({
      where: { id: groupIdInt }
    });

    if (!existingGroup) {
      return res.status(404).json({ error: 'Группа не найдена' });
    }

    const updatedGroup = await prisma.courseGroup.update({
      where: { id: groupIdInt },
      data: {
        name,
        description
      }
    });

    return res.status(200).json({ message: 'Группа успешно обновлена', group: updatedGroup });

  } catch (error) {
    console.error('Ошибка при обновлении группы:', error);
    return res.status(500).json({ error: 'Ошибка сервера при обновлении группы' });
  }
});

courseRouter.post('/:id/posts', async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  const token = req.cookies.auth_token;
  if (!token) {
    return res.status(401).json({ error: 'Токен не найден' });
  }
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  const userId = payload.id;

  try {
    const post = await prisma.post.create({
      data: {
        content,
        groupId: parseInt(id),
        authorId: userId
      }
    });
    res.status(201).json(post);
  } catch (error) {
    console.error('Ошибка при создании поста:', error);
    res.status(500).json({ error: 'Ошибка сервера при создании поста' });
  }
});

courseRouter.get('/:id/posts', async (req, res) => {
  const { id } = req.params;
  const posts = await prisma.post.findMany({
    where: { groupId: parseInt(id) }
  });
  res.status(200).json(posts);
});

courseRouter.post('/posts/:postId/comments', async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;
  const token = req.cookies.auth_token;
  if (!token) {
    return res.status(401).json({ error: 'Токен не найден' });
  }
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  const userId = payload.id;
  const comment = await prisma.comment.create({
    data: { content, postId: parseInt(postId), authorId: userId }
  });
  res.status(201).json(comment);
});

courseRouter.delete("/posts/:id", async (req, res) => {
  const postId = parseInt(req.params.id, 10);

  try {
    const deletedPost = await prisma.post.delete({
      where: { id: postId },
    });

    res.status(200).json({
      message: "Пост и его комментарии удалены",
      deletedPost,
    });
  } catch (error) {
    console.error("Ошибка при удалении поста:", error);
    res.status(500).json({ error: "Не удалось удалить пост" });
  }
});

module.exports = courseRouter;