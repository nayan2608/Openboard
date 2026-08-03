const express = require("express");
const http = require("http");
const cors = require("cors");
const socketIo = require("socket.io");

const app = express(); // initialized and server ready
const server = http.createServer(app); // wrap express in http server

app.use(express.static("public"));
app.use(cors());

const port = process.env.PORT || 3000;

const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000", // or "*" for all, but not recommended in prod
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("Socket connected");

  socket.on("beginPath", (data) => {
    io.sockets.emit("beginPath", data);
  });

  socket.on("drawStroke", (data) => {
    io.sockets.emit("drawStroke", data);
  });

  socket.on("undoRedo", (data) => {
    io.sockets.emit("undoRedo", data);
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected: ", socket.id);
  });
});

server.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
