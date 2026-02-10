
const fs = require("fs");
const path = require("path");

const FILE_PATH = path.join(__dirname, "tasks.json");

function loadTasks() {
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, JSON.stringify([]));
  }
  return JSON.parse(fs.readFileSync(FILE_PATH, "utf-8"));
}

function saveTasks(tasks) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(tasks, null, 2));
}


function getNextId(tasks) {
  if (tasks.length === 0) return 1;
  return Math.max(...tasks.map(task => task.id)) + 1;
}

//add task
function addTask(description) {
  const tasks = loadTasks();
  const now = new Date().toISOString();

  const newTask = {
    id: getNextId(tasks),
    description: description,
    status: "todo",
    createdAt: now,
    updatedAt: now
  };

  tasks.push(newTask);
  saveTasks(tasks);

  return newTask;
}

//update task
function updateTask(id, newDescription) {
  const tasks = loadTasks();
  const task = tasks.find(t => t.id === id);

  if (!task) {
    throw new Error("Task not found");
  }

  task.description = newDescription;
  task.updatedAt = new Date().toISOString();

  saveTasks(tasks);
  return task;
}

//delete task
function deleteTask(id) {
  const tasks = loadTasks();
  const index = tasks.findIndex(t => t.id === id);

  if (index === -1) {
    throw new Error("Task not found");
  }

  const deletedTask = tasks.splice(index, 1);
  saveTasks(tasks);

  return deletedTask[0];
}

//in progress task
function markInProgress(id) {
  return updateStatus(id, "in-progress");
}

//task done
function markDone(id) {
  return updateStatus(id, "done");
}


function updateStatus(id, status) {
  const tasks = loadTasks();
  const task = tasks.find(t => t.id === id);

  if (!task) {
    throw new Error("Task not found");
  }

  task.status = status;
  task.updatedAt = new Date().toISOString();

  saveTasks(tasks);
  return task;
}

//list task
function listTasks(filter = "all") {
  const tasks = loadTasks();

  if (filter === "all") return tasks;
  if (filter === "todo") return tasks.filter(t => t.status === "todo");
  if (filter === "in-progress") return tasks.filter(t => t.status === "in-progress");
  if (filter === "done") return tasks.filter(t => t.status === "done");

  throw new Error("Invalid filter");
}

module.exports = {
  addTask,
  updateTask,
  deleteTask,
  markInProgress,
  markDone,
  listTasks
};
