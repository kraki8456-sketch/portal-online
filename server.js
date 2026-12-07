const express = require("express");
const app = express();
const http = require("http").createServer(app);
const { Server } = require("socket.io");
const io = new Server(http);

app.use(express.static("public"));

const players = {};
const banned = new Set();

io.on("connection", socket => {
  socket.on("joinGame", name => {
    name = String(name || "Pelaaja").slice(0, 20);

    if (banned.has(name.toLowerCase())) {
      socket.emit("banned");
      socket.disconnect(true);
      return;
    }

    players[socket.id] = {
      id: socket.id,
      name,
      isMod: name === "kraki84 (MOD)",
      x: 400,
      y: 300
    };

    socket.emit("currentPlayers", players);
    socket.broadcast.emit("newPlayer", players[socket.id]);
  });

  socket.on("move", position => {
    if (!players[socket.id]) return;

    players[socket.id].x = Number(position.x) || 0;
    players[socket.id].y = Number(position.y) || 0;

    socket.broadcast.emit("playerMoved", players[socket.id]);
  });

  socket.on("banPlayer", targetId => {
    const sender = players[socket.id];

    if (!sender || !sender.isMod) return;

    const target = players[targetId];
    if (!target || target.isMod) return;

    banned.add(target.name.toLowerCase());

    io.to(targetId).emit("banned");
    io.sockets.sockets.get(targetId)?.disconnect(true);

    delete players[targetId];
    io.emit("playerLeft", targetId);
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("playerLeft", socket.id);
  });
});

const PORT = process.env.PORT || 3000;

http.listen(PORT, () => {
  console.log("PORTAL ONLINE toimii portissa " + PORT);
});
