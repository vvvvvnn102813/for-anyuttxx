
const canvas = document.querySelector("#flowerCanvas");
const ctx = canvas.getContext("2d");

const FRAME_COUNT = 8;
const RES = 2;

const flowerSymbols = [
    "10", "13", "28", "A", "V", "MISSYOU", "LOVE"
];

const pinkColors = [
    "#481027", "#822044", "#bc3969",
    "#df608c", "#f48eaf", "#ffc1d6"
];

const whiteColors = [
    "#4a4048", "#857580", "#b5a5ae",
    "#dfcfd7", "#fff0f6", "#ffffff"
];

const greenColors = [
    "#12351c", "#245c32", "#398747",
    "#62b568", "#9bd18b"
];

const flowers = [
    { x: -110, y: -125, size: 0.65, colors: whiteColors },
    { x: 0, y: -165, size: 0.85, colors: pinkColors },
    { x: 110, y: -120, size: 0.7, colors: pinkColors },
    { x: -155, y: -45, size: 0.8, colors: pinkColors },
    { x: -50, y: -65, size: 0.9, colors: whiteColors },
    { x: 65, y: -60, size: 0.9, colors: pinkColors },
    { x: 155, y: -35, size: 0.75, colors: whiteColors },
    { x: -65, y: 30, size: 0.85, colors: pinkColors },
    { x: 65, y: 35, size: 0.8, colors: whiteColors }
];

const petals = [
    [-58, 12, 30, 32, -1.05, 3],
    [58, 12, 30, 32, 1.05, 4],
    [-42, 38, 32, 24, -0.85, 4],
    [42, 38, 32, 24, 0.85, 3],
    [-20, 49, 28, 20, -0.40, 2],
    [20, 49, 28, 20, 0.40, 3],

    [-35, -30, 25, 38, -0.65, 2],
    [-12, -43, 26, 35, -0.20, 3],
    [18, -40, 25, 38, 0.25, 4],
    [42, -25, 25, 35, 0.70, 3],

    [-50, 0, 27, 35, -0.90, 3],
    [-23, -10, 28, 38, -0.40, 4],
    [5, -15, 25, 36, 0.10, 2],
    [30, -5, 28, 36, 0.45, 4],
    [52, 5, 25, 32, 0.90, 3],

    [-36, 25, 30, 28, -0.65, 4],
    [-10, 30, 29, 30, -0.20, 3],
    [20, 28, 30, 29, 0.35, 5],
    [40, 22, 27, 28, 0.65, 4],
    [0, 43, 30, 20, 0.05, 3]
];

const leaves = [
    [-33, 120, 110, 22, -2.95],
    [-61, 65, 120, 25, -2.8],
    [-10, 175, 85, 18, -2.9],

    [61, 120, 110, 22, -0.2],
    [85, 65, 120, 25, -0.35],
    [32, 175, 85, 18, -0.25],

    [13, 110, 70, 15, -2.3],
    [15, 75, 75, 17, -0.85],
    [12, 15, 65, 15, -2.5],
    [9, -10, 60, 14, -0.65]
];

const stemDuration = 2000;
const leafDuration = 2000;
const flowerDuration = 3000;

const flowerTouches = new Map();
const flowerHitAreas = [];

let sceneWidth = 0;
let sceneHeight = 0;
let sceneScale = 1;

let animationStart = 0;
let lastRenderTime = 0;
let ready = false;

let pinkTextures = [];
let whiteTextures = [];
let leafTextures = [];
let stemTextures = [];
let messageTextures = [];

let preparationVersion = 0;


// ============================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================

function clamp(value) {
    return Math.max(0, Math.min(1, value));
}

function stableRandom(index) {

    const value = Math.sin(
        index * 127.1 + 311.7
    ) * 43758.5453;

    return value - Math.floor(value);
}

function getSymbol(index, frame) {

    const value = Math.sin(
        index * 127.1 + frame * 311.7
    ) * 43758.5453;

    const random = value - Math.floor(value);

    return flowerSymbols[
        Math.floor(random * flowerSymbols.length)
    ];
}

function createTexture(width, height) {

    const image = document.createElement("canvas");

    image.width = Math.ceil(width * RES);
    image.height = Math.ceil(height * RES);

    const g = image.getContext("2d");

    g.scale(RES, RES);

    return {
        image,
        g,
        width: image.width / RES,
        height: image.height / RES
    };
}

function resizeCanvas() {

    const mobile = window.innerWidth <= 768;

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        mobile ? 1.5 : 2
    );

    sceneWidth = canvas.clientWidth;
    sceneHeight = canvas.clientHeight;

    canvas.width = Math.round(sceneWidth * dpr);
    canvas.height = Math.round(sceneHeight * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    sceneScale = Math.max(
        0.01,
        Math.min(
            1.25,
            (sceneWidth - 24) / 480,
            sceneHeight / 650
        )
    );
}


// ============================
// СОЗДАНИЕ ЛЕПЕСТКОВ
// ============================

function renderPetal(
    g, x, y, width, height,
    rotation, color, frame
) {

    g.save();

    g.translate(x, y);
    g.rotate(rotation);

    g.beginPath();

    g.moveTo(0, height);

    g.bezierCurveTo(
        -width * 0.7, height * 0.65,
        -width * 1.5, -height * 0.6,
        -width * 0.5, -height * 0.9
    );

    g.quadraticCurveTo(
        0, -height * 1.25,
        width * 0.5, -height * 0.9
    );

    g.bezierCurveTo(
        width * 1.5, -height * 0.6,
        width * 0.7, height * 0.65,
        0, height
    );

    g.closePath();

    g.fillStyle = "black";
    g.fill();
    g.clip();

    const gradient = g.createLinearGradient(
        0, -height,
        0, height
    );

    gradient.addColorStop(0, color);
    gradient.addColorStop(0.45, color);
    gradient.addColorStop(1, "#000000");

    g.fillStyle = gradient;

    g.font = "5px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";

    const count = Math.round(width * height / 12);

    for (let i = 0; i < count; i++) {

        const angle = i * 2.399963;
        const distance = Math.sqrt(i / count);

        const px =
            Math.cos(angle) * distance * width;

        const py =
            Math.sin(angle) * distance * height;

        g.fillText(
            getSymbol(i, frame),
            px,
            py
        );
    }

    g.restore();
}


// ============================
// ГОТОВЫЕ ТЕКСТУРЫ ПИОНОВ
// ============================

function createFlowerTexture(colors, frame) {

    const texture = createTexture(240, 240);

    const g = texture.g;

    g.translate(120, 120);

    for (const petal of petals) {

        const [x, y, w, h, angle, color] = petal;

        renderPetal(
            g,
            x,
            y,
            w,
            h,
            angle,
            colors[color],
            frame
        );
    }

    return texture;
}

function drawFlower(
    x, y, size, colors,
    opening, tilt, frame
) {

    if (opening <= 0) return;

    const textures = colors === pinkColors
        ? pinkTextures
        : whiteTextures;

const texture = textures[frame] || textures[0];

    if (!texture) return;

    const spread = 0.25 + opening * 0.75;

    ctx.save();

    ctx.translate(x, y);
    ctx.scale(size, size);

    ctx.translate(0, 55);
    ctx.rotate(tilt);

    ctx.scale(spread, spread);

    ctx.translate(0, -55);

    ctx.drawImage(
        texture.image,
        -120,
        -120,
        240,
        240
    );

    ctx.restore();
}


// ============================
// ГОТОВЫЕ ТЕКСТУРЫ ЛИСТЬЕВ
// ============================

function createLeafTexture(leaf, frame) {

    const length = leaf[2] * sceneScale;
    const width = leaf[3] * sceneScale;
    const rotation = leaf[4];

    const padding = 24;
    const originY = width + 24;

    const texture = createTexture(
        length + padding * 2,
        originY * 2
    );

    const g = texture.g;

    g.translate(padding, originY);

    g.font = "bold 5px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";

    for (let i = 0; i < 180; i++) {

        const t = stableRandom(
            i + rotation * 1000
        );

        const px = t * length;

        const leafWidth =
            Math.sin(t * Math.PI) * width;

        const py = (
            stableRandom(
                i + 500 + rotation * 1000
            ) * 2 - 1
        ) * leafWidth
            - Math.sin(t * Math.PI) * 10;

        const colorIndex = Math.floor(
            stableRandom(
                i + 700 + rotation * 1000
            ) * greenColors.length
        );

        g.fillStyle = greenColors[colorIndex];

        g.fillText(
            getSymbol(i + rotation * 1000, frame),
            px,
            py
        );
    }

    texture.originX = padding;
    texture.originY = originY;

    return texture;
}

function drawLeaf(index, x, y, progress, elapsed, frame) {

    if (progress <= 0) return;

const texture =
    leafTextures[index][frame] ||
    leafTextures[index][0];

if (!texture) return;

    const rotation = leaves[index][4];

    const wind = Math.sin(
        elapsed / 1400 + x * 0.015
    ) * 0.055;

    ctx.save();

    ctx.translate(x, y);

    ctx.rotate(rotation + wind * progress);

    ctx.scale(progress, progress);

    ctx.drawImage(
        texture.image,
        -texture.originX,
        -texture.originY,
        texture.width,
        texture.height
    );

    ctx.restore();
}


// ============================
// ГОТОВЫЕ ТЕКСТУРЫ СТЕБЛЕЙ
// ============================

function createStemTexture(flower, frame) {

    const dx = flower.x * sceneScale;

    const dy = (
        flower.y + 55 * flower.size - 230
    ) * sceneScale;

    const padding = 24;

    const minX = Math.min(0, dx) - padding;
    const maxX = Math.max(0, dx) + padding + 15;

    const minY = Math.min(0, dy) - padding;
    const maxY = Math.max(0, dy) + padding;

    const texture = createTexture(
        maxX - minX,
        maxY - minY
    );

    const g = texture.g;

    g.translate(-minX, -minY);

    g.font = "bold 6px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";

    for (let i = 0; i <= 100; i++) {

        const t = i / 100;

        const x = dx * t
            + Math.sin(t * Math.PI) * 15;

        const y = dy * t;

        g.fillStyle = greenColors[
            Math.floor(
                stableRandom(i + 200)
                * greenColors.length
            )
        ];

        g.fillText(
            getSymbol(i, frame),
            x,
            y
        );
    }

    texture.minX = minX;
    texture.minY = minY;
    texture.dy = dy;

    return texture;
}

function drawStem(
    index, x, y, progress, wind, frame
) {

    if (progress <= 0) return;

const texture =
    stemTextures[index][frame] ||
    stemTextures[index][0];

if (!texture) return;

    ctx.save();

    ctx.translate(x, y);

    const shear = texture.dy !== 0
        ? wind / texture.dy
        : 0;

    ctx.transform(
        1, 0,
        shear, 1,
        0, 0
    );

    if (progress < 1) {

        ctx.beginPath();

        ctx.rect(
            texture.minX - 20,
            texture.dy * progress - 4,
            texture.width + 40,
            -texture.dy * progress + 30
        );

        ctx.clip();
    }

    ctx.drawImage(
        texture.image,
        texture.minX,
        texture.minY,
        texture.width,
        texture.height
    );

    ctx.restore();
}


// ============================
// РУКОПИСНАЯ НАДПИСЬ
// ============================

const messageCanvas = document.createElement("canvas");

messageCanvas.width = 520;
messageCanvas.height = 100;

const messageCtx = messageCanvas.getContext("2d");

messageCtx.font =
    'bold italic 48px "Snell Roundhand", "Apple Chancery", cursive';

messageCtx.textAlign = "center";
messageCtx.textBaseline = "middle";
messageCtx.fillStyle = "#ffffff";

messageCtx.fillText(
    "Good luck on your exam!",
    260,
    50,
    500
);

const messageData = messageCtx.getImageData(
    0, 0, 520, 100
).data;

const messagePixels = [];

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

function createMessageTexture(frame) {

    const texture = createTexture(520, 100);

    const g = texture.g;

    g.font = "bold 3px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";

    const phase = frame / 16 * Math.PI * 2;

    for (const pixel of messagePixels) {

        const shimmer = Math.sin(
            phase + pixel.x * 0.035
        );

        g.fillStyle = shimmer > 0.4
            ? "#fff0f6"
            : "#ffb8d2";

        g.fillText(
            "8",
            pixel.x,
            pixel.y
        );
    }

    return texture;
}

function drawMessage(x, y, progress, elapsed) {

    if (progress <= 0) return;

    const frame = Math.floor(
        elapsed / (Math.PI * 1000 / 16)
    ) % 16;

    const texture =
    messageTextures[frame] ||
    messageTextures[0];

    if (!texture) return;

    const scale = Math.max(
        0.01,
        Math.min(
            sceneScale * 0.95,
            (sceneWidth - 32) / 520
        )
    );

    ctx.save();

    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.beginPath();

    ctx.rect(
        -260,
        -50,
        Math.min(520, progress * 540),
        100
    );

    ctx.clip();

    ctx.drawImage(
        texture.image,
        -260,
        -50,
        520,
        100
    );

    ctx.restore();
}


// ============================
// ПОДГОТОВКА ТЕКСТУР
// ============================

function nextPaint() {

    return new Promise(resolve => {
        requestAnimationFrame(resolve);
    });
}


async function prepareTextures() {

    const version = ++preparationVersion;

    ready = false;

    resizeCanvas();

    pinkTextures = [];
    whiteTextures = [];
    messageTextures = [];

    leafTextures = leaves.map(() => []);
    stemTextures = flowers.map(() => []);

    flowerTouches.clear();
    flowerHitAreas.length = 0;

    ctx.clearRect(
        0, 0,
        sceneWidth, sceneHeight
    );

    // 1. Подготавливаем первые текстуры стеблей

    for (let i = 0; i < flowers.length; i++) {

        if (version !== preparationVersion) return;

        stemTextures[i][0] =
            createStemTexture(flowers[i], 0);
    }

    // 2. Подготавливаем первую текстуру надписи

    messageTextures[0] = createMessageTexture(0);

    // 3. Запускаем анимацию

    animationStart = performance.now();

    lastRenderTime = 0;

    ready = true;

    await nextPaint();

    // 4. Подготавливаем первые текстуры листьев

    for (let i = 0; i < leaves.length; i++) {

        if (version !== preparationVersion) return;

        leafTextures[i][0] =
            createLeafTexture(leaves[i], 0);

        await nextPaint();
    }

    // 5. Подготавливаем первые текстуры цветов

    if (version !== preparationVersion) return;

    pinkTextures[0] =
        createFlowerTexture(pinkColors, 0);

    await nextPaint();

    if (version !== preparationVersion) return;

    whiteTextures[0] =
        createFlowerTexture(whiteColors, 0);

    await nextPaint();

    // 6. Постепенно создаём остальные кадры

    for (let frame = 1; frame < FRAME_COUNT; frame++) {

        for (let i = 0; i < flowers.length; i++) {

            if (version !== preparationVersion) return;

            stemTextures[i][frame] =
                createStemTexture(flowers[i], frame);
        }

        await nextPaint();

        for (let i = 0; i < leaves.length; i++) {

            if (version !== preparationVersion) return;

            leafTextures[i][frame] =
                createLeafTexture(leaves[i], frame);
        }

        await nextPaint();

        if (version !== preparationVersion) return;

        pinkTextures[frame] =
            createFlowerTexture(pinkColors, frame);

        await nextPaint();

        if (version !== preparationVersion) return;

        whiteTextures[frame] =
            createFlowerTexture(whiteColors, frame);

        await nextPaint();
    }

    // 7. Остальные кадры надписи

    for (let frame = 1; frame < 16; frame++) {

        if (version !== preparationVersion) return;

        messageTextures[frame] =
            createMessageTexture(frame);

        await nextPaint();
    }
}


// ============================
// ОТРИСОВКА БУКЕТА
// ============================

function drawBouquet(now) {

    if (!ready) return;

    flowerHitAreas.length = 0;

    ctx.clearRect(
        0, 0,
        sceneWidth,
        sceneHeight
    );

    const elapsed = now - animationStart;

    const frame = Math.max(
        0,
        Math.floor(elapsed / 125)
    ) % FRAME_COUNT;

    const scale = sceneScale;

    const centerX = sceneWidth / 2;
    const centerY = sceneHeight / 2;

    const stemX = centerX;
    const stemY = centerY + 230 * scale;

    const stemProgress = clamp(
        elapsed / stemDuration
    );

    const leafProgress = clamp(
        (elapsed - stemDuration) / leafDuration
    );

    const flowerProgress = clamp(
        (
            elapsed
            - stemDuration
            - leafDuration
        ) / flowerDuration
    );

    const messageProgress = clamp(
        elapsed / 4000
    );

    drawMessage(
        centerX,
        centerY + 275 * scale,
        messageProgress,
        elapsed
    );


    // Стебли

    flowers.forEach((flower, index) => {

        const wind = Math.sin(
            elapsed / 1400 + index * 0.35
        ) * 5 * scale;

        drawStem(
            index,
            stemX,
            stemY,
            stemProgress,
            wind * stemProgress,
            frame
        );
    });

    if (stemProgress < 1) return;


    // Листья

    leaves.forEach((leaf, index) => {

        const x = centerX + (
            index >= 6
                ? leaf[0]
                : leaf[0] * scale
        );

        const y = centerY + leaf[1] * scale;

        drawLeaf(
            index,
            x,
            y,
            leafProgress,
            elapsed,
            frame
        );
    });

    if (leafProgress < 1) return;

    if (flowerProgress <= 0) return;


    // Распускание пионов

    const bloom = Math.sin(
        flowerProgress * Math.PI / 2
    );

    flowers.forEach((flower, index) => {

        const delay = index * 0.08;

        const growth = clamp(
            (bloom - delay) / (1 - delay)
        );

        if (growth <= 0) return;

        let size = flower.size * scale * growth;


        // Реакция на прикосновение

        const touchTime = flowerTouches.get(index);

        if (touchTime !== undefined) {

            const touchElapsed = now - touchTime;

            if (touchElapsed < 1200) {

                size *= 1 + Math.sin(
                    clamp(touchElapsed / 1200)
                    * Math.PI
                ) * 0.12;

            } else {

                flowerTouches.delete(index);
            }
        }


        // Покачивание цветов

        const wind = Math.sin(
            elapsed / 1400 + index * 0.35
        ) * 5 * scale;

        const baseX =
            centerX + flower.x * scale + wind;

        const baseY = centerY + (
            flower.y + 55 * flower.size
        ) * scale;

        const sway = Math.sin(
            elapsed / 1000 + index * 0.65
        ) * 0.09 * growth;

        const tilt =
            (flower.x / 155) * 0.22 * growth
            + sway;

        const flowerY = baseY - 55 * size;

        flowerHitAreas.push({
            index,
            x: baseX,
            y: flowerY,
            radius: 85 * size
        });

        drawFlower(
            baseX,
            flowerY,
            size,
            flower.colors,
            growth,
            tilt,
            frame
        );
    });
}


// ============================
// ИНТЕРАКТИВНОСТЬ
// ============================

canvas.addEventListener("pointerdown", event => {

    if (!ready) return;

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


// ============================
// ЗАПУСК АНИМАЦИИ
// ============================

function animate(now) {

    const mobile = window.innerWidth <= 768;

    const frameInterval = mobile
        ? 1000 / 30
        : 1000 / 60;

    if (ready) {

        const delta = now - lastRenderTime;

        if (delta >= frameInterval) {

            drawBouquet(now);

            lastRenderTime =
                now - delta % frameInterval;
        }
    }

    requestAnimationFrame(animate);
}

let resizeTimer;

window.addEventListener("resize", () => {

    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {

        if (
            canvas.clientWidth !== sceneWidth ||
            canvas.clientHeight !== sceneHeight
        ) {
            prepareTextures();
        }

    }, 250);
});

prepareTextures();

requestAnimationFrame(animate);
