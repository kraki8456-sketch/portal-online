const express = require("express");
const app = express();
const http = require("http").createServer(app);
const { Server } = require("socket.io");
const io = new Server(http);

app.use(express.static("public"));

let players = {};

io.on("connection", socket => {
  console.log("Pelaaja liittyi:", socket.id);

  socket.on("joinGame", name => {
    players[socket.id] = {
      id: socket.id,
      name,
      x: 400,
      y: 300
    };

    socket.emit("currentPlayers", players);
    socket.broadcast.emit("newPlayer", players[socket.id]);
  });

  socket.on("move", position => {
    if (!players[socket.id]) return;
    players[socket.id].x = position.x;
    players[socket.id].y = position.y;
    socket.broadcast.emit("playerMoved", players[socket.id]);
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("playerLeft", socket.id);
  });
});

http.listen(3000, () => {
  console.log("PORTAL ONLINE palvelin toimii portissa 3000");
});