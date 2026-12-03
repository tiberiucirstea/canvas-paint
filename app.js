// ===================== Drawing settings =====================
// The values chosen by the user in the toolbar.
// They are used when a new shape is drawn.
let currentTool = "ellipse";   // "ellipse", "rectangle" or "line"
let strokeColor = "#000000";   // color of the shape's outline
let lineWidth = 2;             // thickness of the shape's outline
let backgroundColor = "#ffffff";

// ===================== Tool buttons =====================
// All the buttons that have a data-tool attribute (Ellipse, Rectangle, Line)
const toolButtons = document.querySelectorAll("[data-tool]");

for (let i = 0; i < toolButtons.length; i++) {
    toolButtons[i].addEventListener("click", function () {
        // this.dataset.tool reads the value of the data-tool attribute
        // https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes
        currentTool = this.dataset.tool;

        // Only the clicked button is shown as selected
        for (let j = 0; j < toolButtons.length; j++) {
            toolButtons[j].classList.remove("selected");
        }
        this.classList.add("selected");
    });
}

// ===================== Color and width =====================
// "input" is triggered every time the value changes (also while dragging)
// https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event
document.getElementById("strokeColor").addEventListener("input", function () {
    strokeColor = this.value;
});

document.getElementById("lineWidth").addEventListener("input", function () {
    // the value of an input is always a string, so it is converted to a number
    lineWidth = parseInt(this.value);

    // the chosen width is also written next to the slider
    // https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent
    document.getElementById("lineWidthValue").textContent = lineWidth + " px";
});

document.getElementById("backgroundColor").addEventListener("input", function () {
    backgroundColor = this.value;
    // the canvas is drawn again, so the new background appears behind the existing shapes
    drawAll();
});

// ===================== Canvas and shapes =====================
const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d"); // CanvasRenderingContext2D

// All the shapes drawn so far. Each shape is an object:
// { type, x, y, width, height, color, lineWidth }
// (x, y) is the point where the mouse was pressed,
// width and height are the distance to the point where the mouse is released
const shapes = [];

// The shape that is being drawn now (while the mouse button is pressed)
let currentShape = null;

// The position in the shapes array of the shape selected in the list (-1 = no shape is selected)
let selectedIndex = -1;

/**
 * Checks if a shape has a size that can be seen:
 * a line needs a length, an ellipse or a rectangle needs both a width and a height.
 * (in an SVG file, an ellipse or a rectangle with a width or a height of 0 is not drawn at all)
 * @param {object} shape
 * @returns {boolean}
 */
function hasSize(shape) {
    if (shape.type === "line") {
        return shape.width !== 0 || shape.height !== 0;
    }
    return shape.width !== 0 && shape.height !== 0;
}

/**
 * Draws one shape on the canvas.
 * @param {object} shape - the shape to draw
 */
function drawShape(shape) {
    // a shape without a size is not drawn, the same as in the SVG export
    if (!hasSize(shape)) {
        return;
    }

    context.strokeStyle = shape.color;
    context.lineWidth = shape.lineWidth;

    context.beginPath();
    if (shape.type === "ellipse") {
        // the ellipse fits inside the rectangle (x, y, width, height):
        // its center is in the middle of the rectangle and the radii are half of its sides
        // https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/ellipse
        const centerX = shape.x + shape.width / 2;
        const centerY = shape.y + shape.height / 2;
        const radiusX = Math.abs(shape.width / 2);
        const radiusY = Math.abs(shape.height / 2);
        context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
    } else if (shape.type === "rectangle") {
        // rect(x, y, width, height) adds a rectangle to the current path
        // https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/rect
        context.rect(shape.x, shape.y, shape.width, shape.height);
    } else if (shape.type === "line") {
        // the line goes from (x, y) to (x + width, y + height)
        // https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/lineTo
        context.moveTo(shape.x, shape.y);
        context.lineTo(shape.x + shape.width, shape.y + shape.height);
    }
    context.stroke();
}

/**
 * Draws the background and then all the shapes,
 * plus the shape that is being drawn now (the preview).
 */
function drawAll() {
    // the background is a filled rectangle as big as the canvas;
    // it covers everything that was drawn before, so the canvas is "cleared"
    // and the background is part of the image (it is included in the export)
    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < shapes.length; i++) {
        drawShape(shapes[i]);
    }

    if (currentShape !== null) {
        drawShape(currentShape);
    }
}

/**
 * Returns the position of the mouse relative to the top-left corner of the canvas.
 * It works even when the mouse is outside the canvas (the values are then negative
 * or larger than the size of the canvas):
 * clientX / clientY = the position of the mouse in the window,
 * getBoundingClientRect() = the position of the canvas in the window,
 * clientLeft / clientTop = the width of the canvas border (1px), which is not part of the drawing
 * https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX
 * https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
 * https://developer.mozilla.org/en-US/docs/Web/API/Element/clientLeft
 * @param {MouseEvent} ev
 */
function getMousePosition(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
        // Math.round: the canvas can be placed at a fraction of a pixel (it is centered),
        // so the result is rounded to whole pixels (the Properties fields accept only whole numbers)
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/round
        x: Math.round(ev.clientX - rect.left - canvas.clientLeft),
        y: Math.round(ev.clientY - rect.top - canvas.clientTop)
    };
}

// ===================== Drawing with the mouse =====================
// 1. mousedown: a new shape starts at the mouse position
canvas.addEventListener("mousedown", function (ev) {
    // only the left button draws (0 = left, 1 = middle, 2 = right)
    // https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/button
    if (ev.button !== 0) {
        return;
    }

    const position = getMousePosition(ev);
    currentShape = {
        type: currentTool,
        x: position.x,
        y: position.y,
        width: 0,
        height: 0,
        color: strokeColor,
        lineWidth: lineWidth
    };
});

// 2. mousemove: while the button is pressed, the shape follows the mouse (preview)
// (the event is handled on the document, so the shape keeps following the mouse even outside the canvas;
// the part of the shape outside the canvas is simply not visible)
document.addEventListener("mousemove", function (ev) {
    if (currentShape === null) {
        return; // the mouse button is not pressed
    }
    const position = getMousePosition(ev);
    currentShape.width = position.x - currentShape.x;
    currentShape.height = position.y - currentShape.y;
    drawAll();
});

// 3. mouseup: the shape is saved in the list of shapes
// (the event is handled on the document, so it works even if the mouse is released outside the canvas)
document.addEventListener("mouseup", function () {
    if (currentShape === null) {
        return;
    }
    // the shape is saved only if it has a size
    // (a simple click, without moving the mouse, does not create a shape)
    if (hasSize(currentShape)) {
        shapes.push(currentShape);
    }
    currentShape = null;
    drawAll();
    updateShapeList();
});

// ===================== List of shapes =====================
const shapeList = document.getElementById("shapeList");

/**
 * Displays all the shapes from the shapes array in the list from the side panel.
 * Each item has the name of the shape and a Delete button.
 */
function updateShapeList() {
    // the old items are removed and the list is built again
    shapeList.innerHTML = "";

    for (let i = 0; i < shapes.length; i++) {
        const li = document.createElement("li");

        // the selected shape is highlighted (the "selected" class from style.css)
        if (i === selectedIndex) {
            li.classList.add("selected");
        }

        // a click on the item selects the shape
        li.addEventListener("click", function () {
            selectShape(i);
        });

        // a small square in the color of the shape
        // (the name stays dark, so it can be read for any color of the shape, even white)
        // className sets the class used in style.css, style.backgroundColor sets the color of the square
        // https://developer.mozilla.org/en-US/docs/Web/API/Element/className
        // https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/style
        const swatch = document.createElement("span");
        swatch.className = "swatch";
        swatch.style.backgroundColor = shapes[i].color;

        // the name of the shape, for example "ellipse 1"
        const name = document.createElement("span");
        name.className = "name";
        name.textContent = shapes[i].type + " " + (i + 1);

        const btnDelete = document.createElement("button");
        btnDelete.type = "button";
        btnDelete.textContent = "Delete";
        btnDelete.addEventListener("click", function (ev) {
            // the button is inside the li, so without this the click would also reach the li and select the shape
            // https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation
            ev.stopPropagation();

            // splice(i, 1) removes one element from position i of the array
            // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/splice
            shapes.splice(i, 1);

            // the selection is updated: the selected shape was deleted, or it moved one position up
            if (i === selectedIndex) {
                selectShape(-1);
            } else if (i < selectedIndex) {
                selectedIndex--;
            }

            drawAll();
            updateShapeList();
        });

        li.appendChild(swatch);
        li.appendChild(name);
        li.appendChild(btnDelete);
        shapeList.appendChild(li);
    }
}

// ===================== Properties of the selected shape =====================
const propertiesForm = document.getElementById("propertiesForm");
const propX = document.getElementById("propX");
const propY = document.getElementById("propY");
const propWidth = document.getElementById("propWidth");
const propHeight = document.getElementById("propHeight");
// the fieldset that contains the 4 fields and the Apply button
const propertiesFields = document.getElementById("propertiesFields");

/**
 * Selects a shape: it is highlighted in the list and its properties are shown in the form.
 * @param {number} index - the position of the shape in the shapes array (-1 = no selection)
 */
function selectShape(index) {
    selectedIndex = index;

    // the fields can be used only while a shape is selected
    // (a disabled fieldset disables all the fields and the button inside it)
    // https://developer.mozilla.org/en-US/docs/Web/API/HTMLFieldSetElement/disabled
    propertiesFields.disabled = (index === -1);

    if (index === -1) {
        // no shape is selected: the form is emptied
        propX.value = "";
        propY.value = "";
        propWidth.value = "";
        propHeight.value = "";
    } else {
        const shape = shapes[index];
        propX.value = Math.round(shape.x);
        propY.value = Math.round(shape.y);
        propWidth.value = Math.round(shape.width);
        propHeight.value = Math.round(shape.height);
    }

    updateShapeList();
}

// Apply: the values from the form are saved in the selected shape
propertiesForm.addEventListener("submit", function (ev) {
    // without this, the form would reload the page
    // https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault
    ev.preventDefault();

    if (selectedIndex === -1) {
        return; // no shape is selected
    }

    // the event is triggered only if all the fields contain whole numbers:
    // the inputs are of type "number" and "required" (see index.html),
    // so the browser shows a message and does not send the form if a field is empty or wrong

    // the values of the inputs are strings, so they are converted to numbers
    const shape = shapes[selectedIndex];
    shape.x = Number(propX.value);
    shape.y = Number(propY.value);
    shape.width = Number(propWidth.value);
    shape.height = Number(propHeight.value);

    drawAll();
});

// ===================== Export PNG =====================
document.getElementById("btnExportPng").addEventListener("click", function () {
    // toDataURL returns the content of the canvas as a PNG image, encoded as text
    // https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toDataURL
    const dataUrl = canvas.toDataURL("image/png");

    // A link is created in memory (it is not added to the page)
    const a = document.createElement("a");
    a.href = dataUrl;
    // The download attribute: the file is downloaded instead of being opened
    // https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#download
    a.download = "drawing.png";

    // Simulate a click on the link
    a.click();
});

// ===================== Export SVG =====================
const svgns = "http://www.w3.org/2000/svg";

/**
 * Creates the SVG element for one shape.
 * Width and height can be negative (when the mouse is dragged to the left or up),
 * but SVG does not accept negative sizes, so the top-left corner is computed with Math.min.
 * @param {object} shape - the shape from the shapes array
 * @returns {SVGElement}
 */
function createSvgShape(shape) {
    let element;

    if (shape.type === "ellipse") {
        // https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/ellipse
        element = document.createElementNS(svgns, "ellipse");
        element.setAttribute("cx", shape.x + shape.width / 2);
        element.setAttribute("cy", shape.y + shape.height / 2);
        element.setAttribute("rx", Math.abs(shape.width / 2));
        element.setAttribute("ry", Math.abs(shape.height / 2));
    } else if (shape.type === "rectangle") {
        // https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/rect
        element = document.createElementNS(svgns, "rect");
        element.setAttribute("x", Math.min(shape.x, shape.x + shape.width));
        element.setAttribute("y", Math.min(shape.y, shape.y + shape.height));
        element.setAttribute("width", Math.abs(shape.width));
        element.setAttribute("height", Math.abs(shape.height));
    } else if (shape.type === "line") {
        // https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/line
        element = document.createElementNS(svgns, "line");
        element.setAttribute("x1", shape.x);
        element.setAttribute("y1", shape.y);
        element.setAttribute("x2", shape.x + shape.width);
        element.setAttribute("y2", shape.y + shape.height);
    }

    // the same outline as on the canvas; the shapes are not filled
    element.setAttribute("stroke", shape.color);
    element.setAttribute("stroke-width", shape.lineWidth);
    element.setAttribute("fill", "none");

    return element;
}

document.getElementById("btnExportSvg").addEventListener("click", function () {
    // 1. The svg element has the same size as the canvas
    const svg = document.createElementNS(svgns, "svg");
    svg.setAttribute("width", canvas.width);
    svg.setAttribute("height", canvas.height);

    // 2. The background is a rectangle as big as the drawing
    const background = document.createElementNS(svgns, "rect");
    background.setAttribute("width", canvas.width);
    background.setAttribute("height", canvas.height);
    background.setAttribute("fill", backgroundColor);
    svg.appendChild(background);

    // 3. One SVG element for each shape, in the same order as on the canvas
    for (let i = 0; i < shapes.length; i++) {
        svg.appendChild(createSvgShape(shapes[i]));
    }

    // 4. The svg element is converted to text
    // https://developer.mozilla.org/en-US/docs/Web/API/XMLSerializer
    const svgText = new XMLSerializer().serializeToString(svg);

    // 5. The text is saved in a file (Blob) and downloaded with a link, like the PNG
    // https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
    const blob = new Blob([svgText], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "drawing.svg";
    a.click();

    // the temporary URL is no longer needed
    URL.revokeObjectURL(url);
});

// ===================== Start =====================
// The background is drawn when the page is loaded
drawAll();
