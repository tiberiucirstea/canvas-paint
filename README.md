# Canvas Paint

A small raster drawing application that runs in the browser. It is built with the HTML `<canvas>` element and plain HTML, CSS and JavaScript, without any library or framework.

![Canvas Paint: a drawing made of rectangles, lines and ellipses, with the list of shapes and the properties of the selected shape on the right](docs/screenshot.png)

## Features

- **Three drawing tools:** ellipse, rectangle and line, drawn with the mouse.
- **Live preview:** while the mouse button is pressed, the shape follows the cursor. The drag can continue past the edge of the canvas, and the part outside is simply not visible.
- **Color and line width:** the outline color and a width between 1 and 20 px are chosen before drawing, and every shape keeps its own values.
- **Background color:** it can be changed at any moment, even after drawing, and it is included in both exports.
- **List of shapes:** every shape appears in the side panel, with its color and its number. Any shape can be deleted.
- **Shape properties:** a shape selected in the list can be moved and resized by editing its X, Y, Width and Height.
- **PNG export:** the drawing is saved as `drawing.png`, exactly as it appears on the canvas.
- **SVG export:** the drawing is saved as `drawing.svg`, made of real vector shapes (`<ellipse>`, `<rect>`, `<line>`), not of an embedded image.
- **Adaptive layout:** in a window narrower than 900 px, the side panel moves under the drawing area, so nothing leaves the screen.

## Getting started

There is nothing to install and nothing to build.

1. Download the project, with Git:

   ```bash
   git clone https://github.com/tiberiucirstea/canvas-paint.git
   ```

   or from GitHub, with **Code → Download ZIP**.
2. Open `index.html` in a browser (a double-click on the file is enough).

The application works offline and does not send any data anywhere.

## How to use

| Action | How |
| --- | --- |
| Draw a shape | Choose **Ellipse**, **Rectangle** or **Line**, then drag on the canvas with the left mouse button. |
| Change the color or the width | Use **Color** and **Line width** before drawing. Shapes that are already drawn do not change. |
| Change the background | Use **Background**, at any moment. |
| Select a shape | Click its name in the **Shapes** list. The shape is highlighted and its values appear in **Properties**. |
| Move or resize a shape | Edit **X**, **Y**, **Width** or **Height**, then press **Apply** or Enter. |
| Delete a shape | Press **Delete** next to its name. |
| Save the drawing | Press **Export PNG** or **Export SVG**. |

A simple click, without moving the mouse, does not create a shape. Only the left mouse button draws.

## Project structure

```text
canvas-paint/
├── index.html    page structure: top bar, drawing area, side panel
├── style.css     layout and appearance (CSS Grid, Flexbox, a media query for narrow windows)
├── app.js        drawing, list of shapes, properties form, PNG and SVG export
├── media/        media files of the project (empty: everything is drawn by the code)
└── docs/         the screenshot used in this README
```

## How it works

- **Data model.** Every shape is an object `{ type, x, y, width, height, color, lineWidth }`, kept in the `shapes` array. `(x, y)` is the point where the drag started, and `width` and `height` can be negative when the drag goes to the left or up.
- **Drawing.** `drawAll()` fills the canvas with the background color, then draws every shape in order, and finally the shape that is being dragged, as a preview. The whole canvas is redrawn after every change, so the canvas always shows the content of the array.
- **Mouse events.** `mousedown` on the canvas starts a new shape. `mousemove` and `mouseup` are handled on the whole document, so the shape keeps following the cursor outside the canvas and is saved wherever the button is released. The position is computed relative to the canvas with `getBoundingClientRect()`.
- **List and properties.** The list is rebuilt from the array after every change. The properties form uses `type="number"` and `required` inputs, so the browser rejects empty or invalid values, and its fieldset is disabled while no shape is selected.
- **PNG export.** `canvas.toDataURL("image/png")` gives the image, which is downloaded through a temporary link with the `download` attribute.
- **SVG export.** An `<svg>` element of the same size as the canvas is built with `createElementNS`: a background `<rect>`, then one element for each shape, with negative sizes converted to positive ones. `XMLSerializer` turns it into text, which is downloaded as a `Blob`.

## Technologies

- HTML5: the Canvas 2D API, form controls (`color`, `range`, `number`)
- CSS3: Grid, Flexbox, a media query, `:empty` and `:disabled`
- JavaScript (ES6), with no libraries
- SVG, for the vector export

## Browser support

Tested in Google Chrome on desktop. Drawing needs a mouse or a trackpad: drawing with a finger on a touch screen is not supported.

## Author

Tiberiu Cîrstea ([tiberiucirstea](https://github.com/tiberiucirstea)). Built as a project for the Multimedia course at the Bucharest University of Economic Studies (ASE).
