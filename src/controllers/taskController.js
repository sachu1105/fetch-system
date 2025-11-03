import prisma from "../prismaClient.js";

export const getTasks = async (req, res) => {
  try {
    // Extract query params with default values
    const {
      page = 1,
      limit = 10,
      sortBy = "createdAt",
      order = "desc",
      completed,
      search,
    } = req.query;

    const skip = (page - 1) * limit;

    // Build dynamic filters
    const filters = {};
    if (completed !== undefined) {
      filters.completed = completed === "true";
    }
    if (search) {
      filters.title = { contains: search, mode: "insensitive" };
    }

    // Fetch total count for pagination info
    const total = await prisma.task.count({ where: filters });

    // Fetch paginated data
    const tasks = await prisma.task.findMany({
      where: filters,
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { [sortBy]: order },
    });

    // Send structured response
    res.status(200).json({
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      totalPages: Math.ceil(total / limit),
      tasks,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Add a new task
export const addTask = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ error: "Title required" });

    const newTask = await prisma.task.create({
      data: { title, userId: req.user.id },
    });

    res.status(201).json(newTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Update a task
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;

    const task = await prisma.task.update({
      where: { id: parseInt(id) },
      data: { title, completed },
    });

    res.status(200).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete a task
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.task.delete({ where: { id: parseInt(id) } });
    res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};
