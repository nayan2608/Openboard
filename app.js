const express = require("express");
const http = require("http");
const cors = require("cors");
const socketIo = require("socket.io");

const app = express(); // initialized and server ready

app.use(express.static("public"));

const server = http.createServer(app); // wrap express in http server

app.use(cors());

const port = process.env.PORT || 5000;
server.listen(port, () => {
    console.log(`Listening on port ${port}`);
});
  

const io = socketIo(server, {
    cors: {
      origin: "http://localhost:3000", // or "*" for all, but not recommended in prod
      methods: ["GET", "POST"],
    },
});

const CANVAS_EVENTS = ["beginpath", "drawstroke", "undoredo"];

io.on("connection", (socket) => {
    console.log("Socket connected");

    for (const event of CANVAS_EVENTS) {
        socket.on(event, (data) => {
            socket.broadcast.emit(event, data);
        });
    }

    socket.on("disconnect", () => {
        console.log("Socket disconnected: ", socket.id);
    });
});
