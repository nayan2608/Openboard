const canvas = document.querySelector("canvas");
const tool = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const pencilColors = document.querySelectorAll(".pencil-color");
const pencilWidthElement = document.querySelector(".pencil-width");
const eraserWidthElement = document.querySelector(".eraser-width");
const downloadBtn = document.querySelector(".download");
const redoBtn = document.querySelector(".redo");
const undoBtn = document.querySelector(".undo");

let mousedown = false;

let pencilColor = "red";
const eraserColor = "white";

let penWidth = Number(pencilWidthElement.value);
let eraserWidth = Number(eraserWidthElement.value);

tool.strokeStyle = pencilColor;
tool.lineWidth = penWidth;
// tool.lineCap = "round";
// tool.lineJoin = "round";

let undoRedoTracker = [];
let track = 0;

canvas.addEventListener("mousedown", (e) => {
  mousedown = true;

  let data = {
    x: e.clientX,
    y: e.clientY,
  };

  // beginPath(data);
  socket.emit("beginPath", data);
});

canvas.addEventListener("mousemove", (e) => {
  if (mousedown) {
    let data = {
      x: e.clientX,
      y: e.clientY,
      color: eraserFlag ? eraserColor : pencilColor,
      width: eraserFlag ? eraserWidth : penWidth,
    };

    // drawStroke(data);
    socket.emit("drawStroke", data);
  }
});

canvas.addEventListener("mouseup", (e) => {
  mousedown = false;

  const url = canvas.toDataURL();
  undoRedoTracker.push(url);
  track = undoRedoTracker.length - 1;
});

redoBtn.addEventListener("click", (e) => {
  if (track < undoRedoTracker.length - 1) {
    track++;
  }

  let trackObj = {
    trackValue: track,
    undoRedoTracker,
  };

  // undoRedoCanvas(trackObj);
  socket.emit("undoRedo", trackObj);
});

undoBtn.addEventListener("click", (e) => {
  if (track > 0) {
    track--;
  }

  let trackObj = {
    trackValue: track,
    undoRedoTracker,
  };

  // undoRedoCanvas(trackObj);
  socket.emit("undoRedo", trackObj);
});

function undoRedoCanvas(trackObj) {
  track = trackObj.trackValue;
  undoRedoTracker = trackObj.undoRedoTracker;

  const url = undoRedoTracker[track];
  if (!url) return;
  const img = new Image();
  img.src = url;

  img.onload = (e) => {
    tool.clearRect(0, 0, canvas.width, canvas.height);
    tool.drawImage(img, 0, 0, canvas.width, canvas.height);
  };
}

function beginPath(strokeObject) {
  tool.beginPath();
  tool.moveTo(strokeObject.x, strokeObject.y);
}

function drawStroke(strokeObject) {
  tool.strokeStyle = strokeObject.color;
  tool.lineWidth = strokeObject.width;
  tool.lineTo(strokeObject.x, strokeObject.y);
  tool.stroke();
}

pencilColors.forEach((color) => {
  color.addEventListener("click", (e) => {
    pencilColor = color.classList[0];
    tool.strokeStyle = pencilColor;
    // tool.lineWidth = penWidth;
  });
});

pencilWidthElement.addEventListener("change", (e) => {
  penWidth = pencilWidthElement.value;
  tool.lineWidth = penWidth;
});

eraserWidthElement.addEventListener("change", (e) => {
  eraserWidth = eraserWidthElement.value;
  console.log("eraserWidth changed to: ", eraserWidth);
  tool.lineWidth = eraserWidth;
});

eraser.addEventListener("click", (e) => {
  if (eraserFlag) {
    tool.strokeStyle = eraserColor;
    tool.lineWidth = eraserWidth;
  } else {
    tool.strokeStyle = pencilColor;
    tool.lineWidth = penWidth;
  }
});

downloadBtn.addEventListener("click", (e) => {
  const url = canvas.toDataURL();
  const a = document.createElement("a");
  a.href = url;
  a.download = "board.jpg";
  a.click();
});

socket.on("beginPath", (data) => {
  beginPath(data);
});

socket.on("drawStroke", (data) => {
  drawStroke(data);
});

socket.on("undoRedo", (data) => {
  undoRedoCanvas(data);
});
