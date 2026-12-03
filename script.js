
const canvas = document.querySelector("#flowerCanvas");
const ctx = canvas.getContext("2d");

const FRAME_COUNT = 8;

const pinkColors = [
    "#481027", "#822044", "#bc3969",
    "#df608c", "#f48eaf", "#ffc1d6"
];

const whiteColors = [
    "#4a4048", "#857580", "#b5a5ae",
    "#dfcfd7", "#fff0f6", "#ffffff"
];

// ============================
// РАСПОЛОЖЕНИЕ ЦВЕТОВ
// ============================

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

// ============================
// НАСТРОЙКИ АНИМАЦИИ
// ============================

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

let exportScale = 0.7625;

// ============================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================

function clamp(value) {
    return Math.max(0, Math.min(1, value));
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
// ОТРИСОВКА ГОТОВЫХ ТЕКСТУР
// ============================

function drawSprite(texture, x, y, width, height) {

    ctx.drawImage(
        texture.image,
        texture.sx,
        texture.sy,
        texture.cellWidth,
        texture.cellHeight,
        x,
        y,
        width,
        height
    );
}

// ============================
// ЗАГРУЗКА PNG
// ============================

async function loadSheet(
    name,
    cellWidth,
    cellHeight,
    count,
    metadata = {}
) {

    const image = new Image();

    await new Promise((resolve, reject) => {

        image.onload = resolve;

        image.onerror = () => reject(
            new Error("Cannot load textures/" + name)
        );

        image.src = "textures/" + name;
    });

    if (
        image.naturalWidth !== 4 * cellWidth ||
        image.naturalHeight !==
            Math.ceil(count / 4) * cellHeight
    ) {
        throw new Error(
            "Unexpected sprite dimensions: " + name
        );
    }

    return Array.from(
        { length: count },
        (_, frame) => ({
            ...metadata,
            image,
            cellWidth,
            cellHeight,
            sx: (frame % 4) * cellWidth,
            sy: Math.floor(frame / 4) * cellHeight
        })
    );
}

// ============================
// ПОДГОТОВКА ТЕКСТУР
// ============================

async function prepareTextures() {

    resizeCanvas();

    const response = await fetch(
        "textures/metadata.json"
    );

    if (!response.ok) {
        throw new Error("Cannot load metadata.json");
    }

    const metadata = await response.json();

    if (
        !(metadata.sceneScale > 0) ||
        metadata.resolution !== 2 ||
        metadata.leaf.length !== leaves.length ||
        metadata.stem.length !== flowers.length
    ) {
        throw new Error("Invalid texture metadata");
    }

    exportScale = metadata.sceneScale;

    const loadPlant = t => loadSheet(
        t.name,
        t.cellWidth,
        t.cellHeight,
        FRAME_COUNT,
        t
    );

    [
        pinkTextures,
        whiteTextures,
        messageTextures,
        leafTextures,
        stemTextures
    ] = await Promise.all([

        loadSheet(
            "pink.png",
            480,
            480,
            FRAME_COUNT
        ),

        loadSheet(
            "white.png",
            480,
            480,
            FRAME_COUNT
        ),

        loadSheet(
            "message.png",
            1040,
            200,
            16
        ),

        Promise.all(
            metadata.leaf.map(loadPlant)
        ),

        Promise.all(
            metadata.stem.map(loadPlant)
        )
    ]);

    resizeCanvas();

    animationStart = performance.now();

    lastRenderTime = 0;

    ready = true;

    console.log("SPRITES READY: 22 sheets");
}

// ============================
// ОТРИСОВКА ПИОНОВ
// ============================

function drawFlower(
    x, y, size, colors,
    opening, tilt, frame
) {

    if (opening <= 0) return;

    const textures = colors === pinkColors
        ? pinkTextures
        : whiteTextures;

    const texture = textures[frame];

    if (!texture) return;

    const spread = 0.25 + opening * 0.75;

    ctx.save();

    ctx.translate(x, y);

    ctx.scale(size, size);

    ctx.translate(0, 55);

    ctx.rotate(tilt);

    ctx.scale(spread, spread);

    ctx.translate(0, -55);

    drawSprite(
        texture,
        -120,
        -120,
        240,
        240
    );

    ctx.restore();
}

// ============================
// ОТРИСОВКА ЛИСТЬЕВ
// ============================

function drawLeaf(
    index, x, y,
    progress, elapsed, frame
) {

    if (progress <= 0) return;

    const texture = leafTextures[index][frame];

    const rotation = leaves[index][4];

    const wind = Math.sin(
        elapsed / 1400 + x * 0.015
    ) * 0.055;

    ctx.save();

    ctx.translate(x, y);

    ctx.rotate(rotation + wind * progress);

    const ratio = sceneScale / exportScale;

    ctx.scale(
        progress * ratio,
        progress * ratio
    );

    drawSprite(
        texture,
        -texture.originX,
        -texture.originY,
        texture.width,
        texture.height
    );

    ctx.restore();
}

// ============================
// ОТРИСОВКА СТЕБЛЕЙ
// ============================

function drawStem(
    index, x, y,
    progress, wind, frame
) {

    if (progress <= 0) return;

    const texture = stemTextures[index][frame];

    ctx.save();

    ctx.translate(x, y);

    const ratio = sceneScale / exportScale;

    ctx.scale(ratio, ratio);

    const shear = texture.dy !== 0
        ? wind / (texture.dy * ratio)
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

    drawSprite(
        texture,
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

function drawMessage(x, y, progress, elapsed) {

    if (progress <= 0) return;

    const frame = Math.floor(
        elapsed / (Math.PI * 1000 / 16)
    ) % 16;

    const texture = messageTextures[frame];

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

    drawSprite(
        texture,
        -260,
        -50,
        520,
        100
    );

    ctx.restore();
}

// ============================
// ОСНОВНАЯ АНИМАЦИЯ БУКЕТА
// ============================

function drawBouquet(now) {

    if (!ready) return;

    flowerHitAreas.length = 0;

    ctx.clearRect(
        0,
        0,
        sceneWidth,
        sceneHeight
    );

    const elapsed = Math.max(
        0,
        now - animationStart
    );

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

    // Надпись

    drawMessage(
        centerX,
        centerY + 275 * scale,
        messageProgress,
        elapsed
    );

    // Рост стеблей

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

    // Рост листьев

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

        // Плавное покачивание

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

    for (
        let i = flowerHitAreas.length - 1;
        i >= 0;
        i--
    ) {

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
// ОПТИМИЗАЦИЯ FPS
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

// ============================
// АДАПТАЦИЯ ПОД ЭКРАН
// ============================

window.addEventListener("resize", () => {

    if (
        canvas.clientWidth !== sceneWidth ||
        canvas.clientHeight !== sceneHeight
    ) {
        resizeCanvas();
    }
});

// ============================
// ЗАПУСК
// ============================

prepareTextures().catch(error => {

    console.error(error);

    const notice = document.createElement("div");

    notice.textContent =
        "Unable to load bouquet. Please refresh.";

    notice.style.cssText =
        "position:fixed;" +
        "inset:0;" +
        "display:grid;" +
        "place-items:center;" +
        "color:white;" +
        "background:black;" +
        "text-align:center;" +
        "padding:20px;";

    document.body.appendChild(notice);
});

requestAnimationFrame(animate);
