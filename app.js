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
});

document.getElementById("backgroundColor").addEventListener("input", function () {
    backgroundColor = this.value;
});
