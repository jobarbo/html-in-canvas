import "./style.css";

const canvas = document.getElementById("canvas");
const panel = document.getElementById("panel");
const statusEl = document.getElementById("status");
const paintMeta = document.getElementById("paintMeta");

const xEl = document.getElementById("x");
const yEl = document.getElementById("y");
const rotEl = document.getElementById("rot");
const paintNow = document.getElementById("paintNow");

const support = {
	layoutSubtreeProperty: typeof HTMLCanvasElement !== "undefined" && "layoutSubtree" in HTMLCanvasElement.prototype,
	onpaint: typeof HTMLCanvasElement !== "undefined" && "onpaint" in HTMLCanvasElement.prototype,
	requestPaint: typeof HTMLCanvasElement !== "undefined" && "requestPaint" in HTMLCanvasElement.prototype,
	drawElementImage: typeof CanvasRenderingContext2D !== "undefined" && "drawElementImage" in CanvasRenderingContext2D.prototype,
	ctxReset: typeof CanvasRenderingContext2D !== "undefined" && "reset" in CanvasRenderingContext2D.prototype,
};

statusEl.innerHTML = [
	"<strong>Support check</strong>",
	"layoutSubtree property: " + support.layoutSubtreeProperty,
	"onpaint event: " + support.onpaint,
	"requestPaint(): " + support.requestPaint,
	"2D drawElementImage(): " + support.drawElementImage,
	"2D reset(): " + support.ctxReset,
].join("<br>");

const ctx = canvas.getContext("2d");
let paintCount = 0;

function resetContext() {
	if (support.ctxReset) {
		ctx.reset();
		return;
	}
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function renderFrame(changedCount = "n/a") {
	paintCount += 1;
	paintMeta.textContent = "paint count: " + paintCount + " | changed elements: " + changedCount;

	resetContext();

	const rot = Number(rotEl.value) * (Math.PI / 180);
	const x = Number(xEl.value);
	const y = Number(yEl.value);

	ctx.fillStyle = "#e8fbff";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	ctx.save();
	ctx.translate(canvas.width * 0.08, canvas.height * 0.08);
	ctx.rotate(rot);

	const transform = ctx.drawElementImage(panel, x, y);
	panel.style.transform = transform.toString();
	ctx.restore();
}

function resizeCanvasToDevicePixels(entry) {
	const dpcb = entry.devicePixelContentBoxSize && entry.devicePixelContentBoxSize[0];
	if (dpcb) {
		canvas.width = dpcb.inlineSize;
		canvas.height = dpcb.blockSize;
	} else {
		const rect = canvas.getBoundingClientRect();
		canvas.width = Math.round(rect.width * window.devicePixelRatio);
		canvas.height = Math.round(rect.height * window.devicePixelRatio);
	}
}

function drawFallback() {
	ctx.save();
	ctx.clearRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = "#fff";
	ctx.fillRect(0, 0, canvas.width, canvas.height);
	ctx.fillStyle = "#111";
	ctx.font = "16px sans-serif";
	ctx.fillText("Experimental HTML-in-Canvas API is not enabled.", 20, 36);
	ctx.fillText("Use Chrome Canary and turn on chrome://flags/#canvas-draw-element", 20, 64);
	ctx.restore();
}

function requestPaintSafe() {
	if (support.requestPaint) {
		canvas.requestPaint();
	} else if (support.drawElementImage) {
		renderFrame("manual");
	} else {
		drawFallback();
	}
}

if (!support.drawElementImage) {
	drawFallback();
} else {
	if (support.layoutSubtreeProperty) {
		canvas.layoutSubtree = true;
	}

	const handlePaint = (event) => {
		const changedCount = event && event.changedElements ? event.changedElements.length : "n/a";
		renderFrame(changedCount);
	};

	canvas.addEventListener("paint", handlePaint);
	if (support.onpaint) {
		canvas.onpaint = handlePaint;
	}

	const resizeObserver = new ResizeObserver((entries) => {
		resizeCanvasToDevicePixels(entries[0]);
		requestPaintSafe();
	});

	resizeObserver.observe(canvas, {box: "device-pixel-content-box"});

	const repaintInputs = [xEl, yEl, rotEl, panel];
	repaintInputs.forEach((el) => {
		el.addEventListener("input", requestPaintSafe);
		el.addEventListener("change", requestPaintSafe);
	});

	paintNow.addEventListener("click", requestPaintSafe);
	requestPaintSafe();
}

panel.addEventListener("submit", (event) => {
	event.preventDefault();
	requestPaintSafe();
});
