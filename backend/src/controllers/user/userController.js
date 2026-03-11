const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const path = require('path');

class UserController {
async getProfile(req, res) {
  try {
    const { username } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        profile: true,
        experiences: {
          orderBy: { startDate: 'desc' }
        },
        skills: {
          include: { skill: true }
        },
        projects: {
          where: { isPublic: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: {
            _count: {
              select: {
                releases: true,
                posts: true
              }
            }
          }
        },
        _count: {
          select: {
            projects: true,
            posts: true,
            followers: true,
            following: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

let isFollowing = false;
if (req.user) {
  
  // Используем raw query для гарантии
  const result = await prisma.$queryRaw`
    SELECT * FROM "Follow" 
    WHERE "followerId" = ${req.user.id} 
    AND "followingId" = ${user.id}
  `;
  
  isFollowing = result.length > 0;
}

    // Убираем чувствительные данные
    const { password, ...userWithoutPassword } = user;
    
    
    res.json({
      ...userWithoutPassword,
      isFollowing
    });
  } catch (e) {
    console.error('Error in getProfile:', e);
    res.status(500).json({ message: 'Ошибка получения профиля' });
  }
}

  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const { fullName, bio, location, website, github, linkedin } = req.body;

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { fullName, bio, location, website, github, linkedin },
        select: {
          id: true,
          email: true,
          fullName: true,
          username: true,
          bio: true,
          location: true,
          website: true,
          github: true,
          linkedin: true,
          avatar: true
        }
      });

      res.json(updatedUser);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Ошибка обновления профиля' });
    }
  }

  async uploadAvatar(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Файл не загружен' });
    }

    const userId = req.user.id;
    
    // Создаем URL для доступа к файлу
    const avatarUrl = `/uploads/${req.file.filename}`;
    
    // Если у пользователя уже был аватар, удалим старый файл
    const oldUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { avatar: true }
    });

    if (oldUser?.avatar) {
      const oldFilePath = path.join(__dirname, '../../../', oldUser.avatar);
      try {
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
          console.log('Старый аватар удален:', oldFilePath);
        }
      } catch (err) {
        console.log('Ошибка при удалении старого аватара:', err);
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarUrl },
      select: { 
        id: true,
        avatar: true,
        fullName: true,
        username: true 
      }
    });

    console.log('Аватар загружен:', avatarUrl);
    res.json({ 
      message: 'Аватар успешно загружен',
      avatar: updatedUser.avatar,
      user: updatedUser
    });
  } catch (e) {
    console.error('Ошибка загрузки аватара:', e);
    res.status(500).json({ 
      message: 'Ошибка загрузки аватара',
      error: e.message 
    });
  }
}

async addExperience(req, res) {
  try {
    const userId = req.user.id;
    const { company, position, description, startDate, endDate, current } = req.body;

    // Проверка обязательных полей
    if (!company || !position) {
      return res.status(400).json({ 
        message: 'Компания и должность обязательны' 
      });
    }

    // Валидация даты начала
    if (!startDate) {
      return res.status(400).json({ 
        message: 'Дата начала обязательна' 
      });
    }

    const parsedStartDate = new Date(startDate);
    if (isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({ 
        message: 'Некорректная дата начала' 
      });
    }

    // Валидация даты окончания (если указана)
    let parsedEndDate = null;
    if (endDate) {
      parsedEndDate = new Date(endDate);
      if (isNaN(parsedEndDate.getTime())) {
        return res.status(400).json({ 
          message: 'Некорректная дата окончания' 
        });
      }
    }

    const experience = await prisma.experience.create({
      data: {
        userId,
        company,
        position,
        description,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        current: current || false
      }
    });

    res.status(201).json(experience);
  } catch (e) {
    console.error('Ошибка добавления опыта:', e);
    res.status(500).json({ 
      message: 'Ошибка добавления опыта',
      error: e.message 
    });
  }
}

  async updateExperience(req, res) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { company, position, description, startDate, endDate, current } = req.body;

    // Проверяем, что опыт принадлежит пользователю
    const existing = await prisma.experience.findFirst({
      where: { 
        id: parseInt(id), 
        userId 
      }
    });

    if (!existing) {
      return res.status(403).json({ message: 'Нет доступа' });
    }

    // Создаем объект с данными для обновления, исключая undefined поля
    const updateData = {};
    
    if (company !== undefined) updateData.company = company;
    if (position !== undefined) updateData.position = position;
    if (description !== undefined) updateData.description = description;
    if (current !== undefined) updateData.current = current;
    
    // Обработка дат с валидацией
    if (startDate !== undefined) {
      const parsedStartDate = new Date(startDate);
      if (isNaN(parsedStartDate.getTime())) {
        return res.status(400).json({ 
          message: 'Некорректная дата начала' 
        });
      }
      updateData.startDate = parsedStartDate;
    }
    
    if (endDate !== undefined) {
      if (endDate === null) {
        updateData.endDate = null;
      } else {
        const parsedEndDate = new Date(endDate);
        if (isNaN(parsedEndDate.getTime())) {
          return res.status(400).json({ 
            message: 'Некорректная дата окончания' 
          });
        }
        updateData.endDate = parsedEndDate;
      }
    }

    // Проверяем, что есть хотя бы одно поле для обновления
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ 
        message: 'Нет данных для обновления' 
      });
    }

    const experience = await prisma.experience.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    res.json(experience);
  } catch (e) {
    console.error('Ошибка обновления опыта:', e);
    res.status(500).json({ 
      message: 'Ошибка обновления опыта',
      error: e.message 
    });
  }
}

  async deleteExperience(req, res) {
    try {
      const userId = req.user.id;
      const { id } = req.params;

      // Проверяем, что опыт принадлежит пользователю
      const existing = await prisma.experience.findFirst({
        where: { id: parseInt(id), userId }
      });

      if (!existing) {
        return res.status(403).json({ message: 'Нет доступа' });
      }

      await prisma.experience.delete({
        where: { id: parseInt(id) }
      });

      res.json({ message: 'Опыт удален' });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Ошибка удаления опыта' });
    }
  }

  async addSkills(req, res) {
    try {
      const userId = req.user.id;
      const { skills } = req.body; // [{ skillId: 1, level: 5 }, ...]

      // Создаем связи пользователя с навыками
      const userSkills = await Promise.all(
        skills.map(async (s) => {
          return prisma.userSkill.upsert({
            where: {
              userId_skillId: {
                userId,
                skillId: s.skillId
              }
            },
            update: { level: s.level },
            create: {
              userId,
              skillId: s.skillId,
              level: s.level
            },
            include: { skill: true }
          });
        })
      );

      res.json(userSkills);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Ошибка добавления навыков' });
    }
  }

  async removeSkill(req, res) {
    try {
      const userId = req.user.id;
      const { skillId } = req.params;

      await prisma.userSkill.delete({
        where: {
          userId_skillId: {
            userId,
            skillId: parseInt(skillId)
          }
        }
      });

      res.json({ message: 'Навык удален' });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Ошибка удаления навыка' });
    }
  }

  async follow(req, res) {
    try {
      const followerId = req.user.id;
      const followingId = parseInt(req.params.userId);

      if (followerId === followingId) {
        return res.status(400).json({ message: 'Нельзя подписаться на себя' });
      }

      const follow = await prisma.follow.create({
        data: {
          followerId,
          followingId
        },
        include: {
          following: {
            select: { id: true, fullName: true, username: true, avatar: true }
          }
        }
      });

      res.json(follow);
    } catch (e) {
      if (e.code === 'P2002') {
        return res.status(400).json({ message: 'Вы уже подписаны' });
      }
      console.error(e);
      res.status(500).json({ message: 'Ошибка подписки' });
    }
  }

  async unfollow(req, res) {
    try {
      const followerId = req.user.id;
      const followingId = parseInt(req.params.userId);

      await prisma.follow.delete({
        where: {
          followerId_followingId: {
            followerId,
            followingId
          }
        }
      });

      res.json({ message: 'Подписка отменена' });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Ошибка отмены подписки' });
    }
  }

  async getFollowers(req, res) {
    try {
      const userId = parseInt(req.params.userId);

      const followers = await prisma.follow.findMany({
        where: { followingId: userId },
        include: {
          follower: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true,
              bio: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json(followers.map(f => f.follower));
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Ошибка получения подписчиков' });
    }
  }

  async getFollowing(req, res) {
    try {
      const userId = parseInt(req.params.userId);

      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        include: {
          following: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatar: true,
              bio: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      res.json(following.map(f => f.following));
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: 'Ошибка получения подписок' });
    }
  }

  async checkFollow(req, res) {
  try {
    const followerId = req.user.id;
    const followingId = parseInt(req.params.userId);

    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId
        }
      }
    });

    res.json({ isFollowing: !!follow });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Ошибка проверки подписки' });
  }
}
}

module.exports = new UserController();