const http = require("http");
const url = require("url");
const taskService = require("./taskService");


const PORT = 3000;

function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject("Invalid JSON body");
      }
    });
  });
}


const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Set response header
  res.setHeader("Content-Type", "application/json");

  try {

    //for post /tasks
    if (method === "POST" && pathname === "/tasks") {
      const body = await getRequestBody(req);

      if (!body.description) {
        throw new Error("Description is required");
      }

      const task = taskService.addTask(body.description);
      res.statusCode = 201;
      res.end(JSON.stringify(task));
    }

//for get

    else if (method === "GET" && pathname === "/tasks") {
      const status = parsedUrl.query.status || "all";
      const tasks = taskService.listTasks(status);
      res.statusCode = 200;
      res.end(JSON.stringify(tasks));
    }


//for post /tasks/update

    else if (method === "POST" && pathname === "/tasks/update") {
      const body = await getRequestBody(req);

      if (!body.id || !body.description) {
        throw new Error("ID and description are required");
      }

      const task = taskService.updateTask(body.id, body.description);
      res.statusCode = 200;
      res.end(JSON.stringify(task));
    }

//for post /tasks/status

    else if (method === "POST" && pathname === "/tasks/status") {
      const body = await getRequestBody(req);

      if (!body.id || !body.status) {
        throw new Error("ID and status are required");
      }

      let task;
      if (body.status === "done") {
        task = taskService.markDone(body.id);
      } else if (body.status === "in-progress") {
        task = taskService.markInProgress(body.id);
      } else {
        throw new Error("Invalid status value");
      }

      res.statusCode = 200;
      res.end(JSON.stringify(task));
    }

//for post /tasks/delete

    else if (method === "POST" && pathname === "/tasks/delete") {
      const body = await getRequestBody(req);

      if (!body.id) {
        throw new Error("ID is required");
      }

      const deletedTask = taskService.deleteTask(body.id);
      res.statusCode = 200;
      res.end(JSON.stringify(deletedTask));
    }

//for put 

else if (method === "PUT" && pathname === "/tasks") {
  const body = await getRequestBody(req);

  if (!body.id || !body.description) {
    throw new Error("ID and description are required");
  }

  const task = taskService.updateTask(body.id, body.description);
  res.statusCode = 200;
  res.end(JSON.stringify(task));
}


// for invalid route
    else {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: "Route not found" }));
    }
  } catch (error) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: error.message || error }));
  }
});


// server starts

server.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
