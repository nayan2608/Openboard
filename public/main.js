// ==========================
// Toolbar
// ==========================

const optionContainer = document.querySelector(".options-container");
const toolContainer = document.querySelector(".tools-container");

const pencil = document.querySelector(".pencil");
const eraser = document.querySelector(".eraser");
const upload = document.querySelector(".upload");
const sticky = document.querySelector(".notepad");

const pencilToolContainer = document.querySelector(".pencil-tool-container");
const eraserToolContainer = document.querySelector(".eraser-tool-container");

// Shared with canvas.js
let eraserFlag = false;

let optionFlag = true;
let pencilFlag = false;

// ==========================
// Toolbar Show / Hide
// ==========================

optionContainer.addEventListener("click", (e) => {
  // true show tool,false hide
  optionFlag = !optionFlag;

  const icon = optionContainer.querySelector("i");

  if (optionFlag) {
    toolContainer.style.display = "flex";
    icon.classList.remove("bi-x-lg");
    icon.classList.add("bi-list");
  } else {
    toolContainer.style.display = "none";
    pencilToolContainer.style.display = "none";
    eraserToolContainer.style.display = "none";

    icon.classList.remove("bi-list");
    icon.classList.add("bi-x-lg");
  }
});

// ==========================
// Pencil Tool
// ==========================

function setCursor(toolName) {
  if (toolName === "pencil") {
    canvas.style.cursor = "url('img/pencil.png') 0 24, auto";
  } else if (toolName === "eraser") {
    canvas.style.cursor = "url('img/eraser.png') 0 24, auto";
  } else {
    canvas.style.cursor = "default";
  }
}

pencil.addEventListener("click", (e) => {
  // true show pencil,false hide
  pencilFlag = !pencilFlag;

  pencilToolContainer.style.display = pencilFlag ? "block" : "none";
  //   setCursor(pencilFlag ? "pencil" : "default");
});

// ==========================
// Eraser Tool
// ==========================

eraser.addEventListener("click", (e) => {
  // true show eraser,false hide
  eraserFlag = !eraserFlag;

  eraserToolContainer.style.display = eraserFlag ? "flex" : "none";
});

// ==========================
// Upload Image
// ==========================

upload.addEventListener("click", (e) => {
  const input = document.createElement("input");
  input.type = "file";
  input.click();

  input.onchange = () => {
    const file = input.files && input.files[0];

    if (!file) return;

    const url = URL.createObjectURL(file);

    createSticky(`
        <div class="header-container">
            <div class="minimize"></div>
            <div class="remove"></div>
        </div>

        <div class="note-container">
            <img src="${url}" />
        </div>
    `);
  };
});

// ==========================
// Sticky Notes
// ==========================

sticky.addEventListener("click", (e) => {
  createSticky(`
        <div class="header-container">
            <div class="minimize"></div>
            <div class="remove"></div>
        </div>

        <div class="note-container">
            <textarea spellcheck="false"></textarea>
        </div>
    `);
});

// ==========================
// Sticky Creator
// ==========================

function createSticky(html) {
  let stickyContainer = document.createElement("div");
  stickyContainer.setAttribute("class", "sticky-container");
  stickyContainer.innerHTML = html;

  document.body.appendChild(stickyContainer);

  let minimize = stickyContainer.querySelector(".minimize");
  let remove = stickyContainer.querySelector(".remove");
  noteAction(minimize, remove, stickyContainer);

  stickyContainer.onmousedown = function (event) {
    dragAndDrop(stickyContainer, event);
  };

  stickyContainer.ondragstart = function () {
    return false;
  };
}

function noteAction(minimize, remove, stickyContainer) {
  remove.addEventListener("click", (e) => {
    stickyContainer.remove();
  });

  minimize.addEventListener("click", (e) => {
    let noteContainer = stickyContainer.querySelector(".note-container");
    let display = getComputedStyle(noteContainer).getPropertyValue("display");

    noteContainer.style.display = display === "none" ? "block" : "none";
  });
}

function dragAndDrop(element, event) {
  let shiftX = event.clientX - element.getBoundingClientRect().left;
  let shiftY = event.clientY - element.getBoundingClientRect().top;

  element.style.position = "absolute";
  element.style.zIndex = 1000;

  moveAt(event.pageX, event.pageY);

  // moves at (pageX, pageY) coordinates
  // taking initial shifts into account
  function moveAt(pageX, pageY) {
    element.style.left = pageX - shiftX + "px";
    element.style.top = pageY - shiftY + "px";
  }

  function onMouseMove(event) {
    moveAt(event.pageX, event.pageY);
  }

  // move on mousemove
  document.addEventListener("mousemove", onMouseMove);

  // drop, remove unneeded handlers
  element.onmouseup = function () {
    document.removeEventListener("mousemove", onMouseMove);
    element.onmouseup = null;
  };
}
