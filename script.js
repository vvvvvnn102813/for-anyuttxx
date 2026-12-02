// Настройка Canvas

const canvas = document.querySelector("#flowerCanvas");
let ctx = canvas.getContext("2d");

function resizeCanvas() {
    const dpr = Math.min(
    window.devicePixelRatio || 1,
    window.innerWidth <= 768 ? 1.5 : 2
);

    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Символы и цвета

const flowerSymbols = [
    "10", "13", "28", "A", "V", "MISSYOU", "LOVE"
];

const pinkColors = [
    "#481027",
    "#822044",
    "#bc3969",
    "#df608c",
    "#f48eaf",
    "#ffc1d6"
];

const whiteColors = [
    "#4a4048",
    "#857580",
    "#b5a5ae",
    "#dfcfd7",
    "#fff0f6",
    "#ffffff"
];

const greenColors = [
    "#12351c",
    "#245c32",
    "#398747",
    "#62b568",
    "#9bd18b"
];

// Создание лепестка
function getAnimatedSymbol(index) {

    const frame = symbolFrame;

    const value = Math.sin(
        index * 127.1 + frame * 311.7
    ) * 43758.5453;

    const random = value - Math.floor(value);

    return flowerSymbols[
        Math.floor(random * flowerSymbols.length)
    ];
}
const petalCache = new Map();
const glyphCache = new Map();

function drawCachedGlyph(symbol, x, y, color, fontSize) {

    const key = `${symbol}_${color}_${fontSize}`;

    let texture = glyphCache.get(key);

    if (!texture) {

        const glyphCanvas = document.createElement("canvas");
        const glyphCtx = glyphCanvas.getContext("2d");

        const font = `bold ${fontSize}px monospace`;

        glyphCtx.font = font;

        const width = Math.ceil(
            glyphCtx.measureText(symbol).width
        ) + 4;

        const height = fontSize * 2 + 4;

        glyphCanvas.width = width * 2;
        glyphCanvas.height = height * 2;

        glyphCtx.scale(2, 2);

        glyphCtx.font = font;
        glyphCtx.textAlign = "center";
        glyphCtx.textBaseline = "middle";
        glyphCtx.fillStyle = color;

        glyphCtx.fillText(
            symbol,
            width / 2,
            height / 2
        );

        texture = {
            canvas: glyphCanvas,
            width,
            height
        };

        glyphCache.set(key, texture);
    }

    ctx.drawImage(
        texture.canvas,
        x - texture.width / 2,
        y - texture.height / 2,
        texture.width,
        texture.height
    );
}
let symbolFrame = 0;
function renderPetal(x, y, width, height, rotation, color) {
    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.beginPath();

    ctx.moveTo(0, height);

    ctx.bezierCurveTo(
        -width * 0.7, height * 0.65,
        -width * 1.5, -height * 0.6,
        -width * 0.5, -height * 0.9
    );

    ctx.quadraticCurveTo(
        0, -height * 1.25,
        width * 0.5, -height * 0.9
    );

    ctx.bezierCurveTo(
        width * 1.5, -height * 0.6,
        width * 0.7, height * 0.65,
        0, height
    );

    ctx.closePath();

    ctx.fillStyle = "black";
    ctx.fill();
    ctx.clip();

    const gradient = ctx.createLinearGradient(
        0, -height,
        0, height
    );

    gradient.addColorStop(0, color);
    gradient.addColorStop(0.45, color);
    gradient.addColorStop(1, "#000000");

    ctx.fillStyle = gradient;

    ctx.font = "5px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const count = Math.round(width * height / 12);

    for (let i = 0; i < count; i++) {

        const angle = i * 2.399963;
        const distance = Math.sqrt(i / count);

        const px = Math.cos(angle) * distance * width;
        const py = Math.sin(angle) * distance * height;

       const symbol = getAnimatedSymbol(i);
        ctx.fillText(symbol, px, py);
    }

    ctx.restore();
}
function drawPetalTest(
    x,
    y,
    width,
    height,
    rotation,
    color,
    spread = 1
) {

    const key = `${width}_${height}_${color}_${symbolFrame}`;

if (petalCache.size >= 400 && !petalCache.has(key)) {
    const oldestKey = petalCache.keys().next().value;
    petalCache.delete(oldestKey);
}

    let texture = petalCache.get(key);

    if (!texture) {

        const textureCanvas = document.createElement("canvas");

        const resolution = window.innerWidth <= 768
    ? 1.5
    : 2;

        const paddingX = Math.ceil(width * 1.6 + 20);
        const paddingY = Math.ceil(height * 1.4 + 20);

        textureCanvas.width = paddingX * 2 * resolution;
        textureCanvas.height = paddingY * 2 * resolution;

        const mainCtx = ctx;

        try {

            ctx = textureCanvas.getContext("2d");

            ctx.scale(resolution, resolution);

            renderPetal(
                paddingX,
                paddingY,
                width,
                height,
                0,
                color
            );

        } finally {

            ctx = mainCtx;

        }

        texture = {
            canvas: textureCanvas,
            width: paddingX * 2,
            height: paddingY * 2
        };

        petalCache.set(key, texture);
    }

    ctx.save();

    ctx.translate(x, y);
ctx.rotate(rotation);
ctx.scale(spread, spread);

ctx.drawImage(
        texture.canvas,
        -texture.width / 2,
        -texture.height / 2,
        texture.width,
        texture.height
    );

    ctx.restore();
}
// Создание пиона

function drawPeonyTest(
    centerX,
    centerY,
    size,
    colors,
    opening = 1,
    tilt = 0
) {

    ctx.save();

    ctx.translate(centerX, centerY);
    ctx.scale(size, size);

    ctx.translate(0, 55);
    ctx.rotate(tilt);
    ctx.translate(0, -55);

    const petals = [

        // Внешние лепестки

        [-58, 12, 30, 32, -1.05, 3],
        [58, 12, 30, 32, 1.05, 4],
        [-42, 38, 32, 24, -0.85, 4],
        [42, 38, 32, 24, 0.85, 3],
        [-20, 49, 28, 20, -0.40, 2],
        [20, 49, 28, 20, 0.40, 3],

        // Задние лепестки

        [-35, -30, 25, 38, -0.65, 2],
        [-12, -43, 26, 35, -0.20, 3],
        [18, -40, 25, 38, 0.25, 4],
        [42, -25, 25, 35, 0.70, 3],

        // Средние лепестки

        [-50, 0, 27, 35, -0.90, 3],
        [-23, -10, 28, 38, -0.40, 4],
        [5, -15, 25, 36, 0.10, 2],
        [30, -5, 28, 36, 0.45, 4],
        [52, 5, 25, 32, 0.90, 3],

        // Передние лепестки

        [-36, 25, 30, 28, -0.65, 4],
        [-10, 30, 29, 30, -0.20, 3],
        [20, 28, 30, 29, 0.35, 5],
        [40, 22, 27, 28, 0.65, 4],
        [0, 43, 30, 20, 0.05, 3]
    ];

    petals.forEach(([x, y, w, h, angle, color]) => {

        const spread = 0.25 + opening * 0.75;

        const petalX = x * spread;
        const petalY = 55 + (y - 55) * spread;

        const petalWidth = w * spread;
        const petalAngle = angle * opening;

        
        drawPetalTest(
    petalX,
    petalY,
    w,
    h,
    petalAngle,
    colors[color],
    spread
);
    });

    ctx.restore();
}

// Создание стеблей

function drawStem(
    startX,
    startY,
    endX,
    endY,
    progress = 1
) {

    if (progress <= 0) return;

    ctx.save();

    ctx.font = "bold 6px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const count = 100;

    for (let i = 0; i <= count * progress; i++) {

        const t = i / count;

        const x = startX
            + (endX - startX) * t
            + Math.sin(t * Math.PI) * 15;

        const y = startY + (endY - startY) * t;

        const symbol = getAnimatedSymbol(i);

        ctx.fillStyle = greenColors[
    Math.floor(stableRandom(i + 200) * greenColors.length)
];

      drawCachedGlyph(
    symbol,
    x,
    y,
    ctx.fillStyle,
    6
);
    }

    ctx.restore();
}

// Создание листьев
function stableRandom(index) {

    const value = Math.sin(
        index * 127.1 + 311.7
    ) * 43758.5453;

    return value - Math.floor(value);
}
function drawLeaf(
    x,
    y,
    length,
    width,
    rotation,
    progress = 1
) {

    if (progress <= 0) return;

    ctx.save();

    ctx.translate(x, y);

    const leafWind = Math.sin(
        (performance.now() - animationStart) / 1400
        + x * 0.015
    ) * 0.055;

    ctx.rotate(rotation + leafWind * progress);
    ctx.scale(progress, progress);

    ctx.font = "bold 5px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const count = 180;

    for (let i = 0; i < count; i++) {

        const t = stableRandom(i + rotation * 1000);
        const px = t * length;

        const leafWidth = Math.sin(t * Math.PI) * width;

       const py = (
    stableRandom(i + 500 + rotation * 1000) * 2 - 1
) * leafWidth - Math.sin(t * Math.PI) * 10;
       const symbol = getAnimatedSymbol(i + rotation * 1000);

        const colorIndex = Math.floor(
    stableRandom(i + 700 + rotation * 1000)
    * greenColors.length
);

        ctx.fillStyle = greenColors[colorIndex];

      drawCachedGlyph(
    symbol,
    px,
    py,
    ctx.fillStyle,
    5
);
    }

    ctx.restore();
}

// Продолжительность анимации

let animationStart = performance.now();

const stemDuration = 2000;
const leafDuration = 2000;
const flowerDuration = 3000;

// Расположение девяти пионов

const flowers = [

    // Задний ряд

    { x: -110, y: -125, size: 0.65, colors: whiteColors },
    { x: 0, y: -165, size: 0.85, colors: pinkColors },
    { x: 110, y: -120, size: 0.7, colors: pinkColors },

    // Средний ряд

    { x: -155, y: -45, size: 0.8, colors: pinkColors },
    { x: -50, y: -65, size: 0.9, colors: whiteColors },
    { x: 65, y: -60, size: 0.9, colors: pinkColors },
    { x: 155, y: -35, size: 0.75, colors: whiteColors },

    // Передний ряд

    { x: -65, y: 30, size: 0.85, colors: pinkColors },
    { x: 65, y: 35, size: 0.8, colors: whiteColors }
];

// Бордовая пиксельная лента


// Создание всего букета


    // Создание маски рукописной надписи

const messageCanvas = document.createElement("canvas");
const messageCtx = messageCanvas.getContext("2d");

messageCanvas.width = 520;
messageCanvas.height = 100;

const message = "Good luck on your exam!";

messageCtx.font =
    'bold italic 48px "Snell Roundhand", "Apple Chancery", cursive';

messageCtx.textAlign = "center";
messageCtx.textBaseline = "middle";
messageCtx.fillStyle = "#ffffff";

messageCtx.fillText(message, 260, 50, 500);

const messageData = messageCtx.getImageData(
    0, 0, 520, 100
).data;

const messagePixels = [];

// Запоминаем расположение цифр

for (let py = 0; py < 100; py += 2) {
    for (let px = 0; px < 520; px += 2) {

        const index = (py * 520 + px) * 4;

        if (messageData[index + 3] > 100) {

            messagePixels.push({
                x: px,
                y: py
            });
        }
    }
}

// Отрисовка надписи
const messageCache = document.createElement("canvas");

messageCache.width = 1040;
messageCache.height = 200;

const messageCacheCtx = messageCache.getContext("2d");

let lastMessageFrame = -1;
function drawPixelMessage(x, y, scale, progress) {

    if (progress <= 0) return;

    const elapsed = performance.now() - animationStart;
symbolFrame = Math.floor(elapsed / 125) % 8;
    const frame = Math.floor(elapsed / 125);

    if (frame !== lastMessageFrame) {

        lastMessageFrame = frame;

        messageCacheCtx.setTransform(2, 0, 0, 2, 0, 0);

        messageCacheCtx.clearRect(0, 0, 520, 100);

        messageCacheCtx.font = "bold 3px monospace";
        messageCacheCtx.textAlign = "center";
        messageCacheCtx.textBaseline = "middle";

        messagePixels.forEach(pixel => {

            const shimmer = Math.sin(
                elapsed / 500 + pixel.x * 0.035
            );

            messageCacheCtx.fillStyle = shimmer > 0.4
                ? "#fff0f6"
                : "#ffb8d2";

            messageCacheCtx.fillText(
                "8",
                pixel.x,
                pixel.y
            );
        });
    }

    ctx.save();

    ctx.translate(x, y);

    const textScale = Math.min(
        scale * 0.95,
        (canvas.clientWidth - 32) / 520
    );

    ctx.scale(textScale, textScale);

    ctx.beginPath();

    ctx.rect(
        -260,
        -50,
        Math.min(520, progress * 540),
        100
    );

    ctx.clip();

    ctx.drawImage(
        messageCache,
        -260,
        -50,
        520,
        100
    );

    ctx.restore();
}

// Создание всего букета
const flowerTouches = new Map();
const flowerHitAreas = [];
function drawBouquet() {
flowerHitAreas.length = 0;
    ctx.clearRect(
        0,
        0,
        canvas.clientWidth,
        canvas.clientHeight
    );

    const elapsed = performance.now() - animationStart;

    const stemProgress = Math.min(
        elapsed / stemDuration,
        1
    );

    const centerX = canvas.clientWidth / 2;
    const centerY = canvas.clientHeight / 2;

    const scale = Math.min(
    1.25,
    (canvas.clientWidth - 24) / 480,
    canvas.clientHeight / 650
);

    const stemX = centerX;
    const stemY = centerY + 230 * scale;
const messageProgress = Math.max(
    0,
    Math.min(1, elapsed / 4000)
);

drawPixelMessage(
    centerX,
    centerY + 275 * scale,
    scale,
    messageProgress
);
    // Рост и покачивание стеблей

    flowers.forEach((flower, index) => {

        const windOffset = Math.sin(
            elapsed / 1400 + index * 0.35
        ) * 5 * scale * stemProgress;

        drawStem(
            stemX,
            stemY,
            centerX + flower.x * scale + windOffset,
            centerY + (flower.y + 55 * flower.size) * scale,
            stemProgress
        );
    });

    if (stemProgress < 1) return;

    // Рост листьев

    const leafProgress = Math.max(
        0,
        Math.min(
            (elapsed - stemDuration) / leafDuration,
            1
        )
    );

    // Листья слева

    drawLeaf(
        centerX - 33 * scale,
        centerY + 120 * scale,
        110 * scale,
        22 * scale,
        -2.95,
        leafProgress
    );

    drawLeaf(
        centerX - 61 * scale,
        centerY + 65 * scale,
        120 * scale,
        25 * scale,
        -2.8,
        leafProgress
    );

    drawLeaf(
        centerX - 10 * scale,
        centerY + 175 * scale,
        85 * scale,
        18 * scale,
        -2.9,
        leafProgress
    );

    // Листья справа

    drawLeaf(
        centerX + 61 * scale,
        centerY + 120 * scale,
        110 * scale,
        22 * scale,
        -0.2,
        leafProgress
    );

    drawLeaf(
        centerX + 85 * scale,
        centerY + 65 * scale,
        120 * scale,
        25 * scale,
        -0.35,
        leafProgress
    );

    drawLeaf(
        centerX + 32 * scale,
        centerY + 175 * scale,
        85 * scale,
        18 * scale,
        -0.25,
        leafProgress
    );

    // Центральные листья

    drawLeaf(
        centerX + 13,
        centerY + 110 * scale,
        70 * scale,
        15 * scale,
        -2.3,
        leafProgress
    );

    drawLeaf(
        centerX + 15,
        centerY + 75 * scale,
        75 * scale,
        17 * scale,
        -0.85,
        leafProgress
    );

    drawLeaf(
        centerX + 12,
        centerY + 15 * scale,
        65 * scale,
        15 * scale,
        -2.5,
        leafProgress
    );

    drawLeaf(
        centerX + 9,
        centerY - 10 * scale,
        60 * scale,
        14 * scale,
        -0.65,
        leafProgress
    );

    if (leafProgress < 1) return;

    // Распускание цветов

    const flowerProgress = Math.max(
        0,
        Math.min(
            (elapsed - stemDuration - leafDuration)
            / flowerDuration,
            1
        )
    );

    if (flowerProgress <= 0) return;

    const bloom = Math.sin(
        flowerProgress * Math.PI / 2
    );

    flowers.forEach((flower, index) => {

        const delay = index * 0.08;

        const growth = Math.max(
            0,
            Math.min(
                1,
                (bloom - delay) / (1 - delay)
            )
        );

        if (growth <= 0) return;

        const fullSize = flower.size * scale;
    let currentSize = fullSize * growth;

const touchTime = flowerTouches.get(index);

if (touchTime !== undefined) {

    const touchElapsed = performance.now() - touchTime;

    if (touchElapsed < 1200) {

        const progress = touchElapsed / 1200;

        currentSize *= 1 + Math.sin(
            progress * Math.PI
        ) * 0.12;

    } else {

        flowerTouches.delete(index);
    }
}

        const windOffset = Math.sin(
            elapsed / 1400 + index * 0.35
        ) * 5 * scale;

        const baseX = centerX
            + flower.x * scale
            + windOffset;

        const baseY = centerY
            + (flower.y + 55 * flower.size) * scale;

        const sway = Math.sin(
            elapsed / 1000 + index * 0.65
        ) * 0.09 * growth;

        const tilt = (flower.x / 155)
            * 0.22 * growth + sway;
flowerHitAreas.push({
    index: index,
    x: baseX,
    y: baseY - 55 * currentSize,
    radius: 85 * currentSize
});
                drawPeonyTest(
            baseX,
            baseY - 55 * currentSize,
            currentSize,
            flower.colors,
            growth,
            tilt
        );
    });

    
}
    
   

// Запуск анимации

resizeCanvas();



let lastRenderTime = 0;

function animate(now) {

    const isMobile = window.innerWidth <= 768;

    const frameInterval = isMobile
        ? 1000 / 30
        : 1000 / 60;

    const delta = now - lastRenderTime;

    if (delta >= frameInterval) {

        drawBouquet();

        lastRenderTime = now - delta % frameInterval;
    }

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

window.addEventListener("resize", () => {
    resizeCanvas();
    petalCache.clear();
});
canvas.addEventListener("pointerdown", (event) => {

    const rect = canvas.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    for (let i = flowerHitAreas.length - 1; i >= 0; i--) {

        const flower = flowerHitAreas[i];

        const distance = Math.hypot(
            x - flower.x,
            y - flower.y
        );

        if (distance < flower.radius) {

            flowerTouches.set(
                flower.index,
                performance.now()
            );

            break;
        }
    }
});