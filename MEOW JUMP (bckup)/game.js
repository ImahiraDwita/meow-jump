const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


// ===============================
// BACKGROUND MUSIC
// ===============================

const backgroundMusic = {
    menu: new Audio("assets/musics/opening.mp3"),
    gameplay: new Audio("assets/musics/gameplay.mp3"),
    gameover: new Audio("assets/musics/gameover.mp3")
};

let musicEnabled = true;
let musicTarget = "menu";

Object.values(backgroundMusic).forEach(audio => {
    audio.loop = true;
    audio.volume = 0.35;
    audio.preload = "auto";
});

function stopBGM() {
    Object.values(backgroundMusic).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
    });
}

function playBGM(type) {
    if (!musicEnabled) return;

    const selectedMusic = backgroundMusic[type];
    if (!selectedMusic) return;

    Object.values(backgroundMusic).forEach(audio => {
        if (audio !== selectedMusic) {
            audio.pause();
            audio.currentTime = 0;
        }
    });

    selectedMusic.play().catch(error => {
        console.log("Musik menunggu interaksi pengguna:", error);
    });
}

function toggleMusic() {
    musicEnabled = !musicEnabled;

    if (musicEnabled) {
        playBGM(musicTarget);
    } else {
        stopBGM();
    }

    updateMusicButton();
}

function updateMusicButton() {
    const button = document.getElementById("musicToggleButton");

    if (!button) return;

    button.textContent = musicEnabled
        ? "♫ MUSIC: ON"
        : "♫ MUSIC: OFF";
}


const gameContainer = document.getElementById("game-container");
const scoreElement = document.getElementById("score");
const fishElement = document.getElementById("fish");
const menu = document.getElementById("menu");
const gameUI = document.getElementById("game-ui");
const startButton = document.getElementById("startButton");



/* ==========================
   MEOW BEAT SOUND SYSTEM
========================== */


function toggleMusic() {
    musicEnabled = !musicEnabled;

    if (musicEnabled) {
        playBGM(musicTarget);
    } else {
        stopBGM();
    }

    updateMusicButton();
}

function updateMusicButton() {
    const button = document.getElementById("musicToggleButton");

    if (!button) return;

    button.textContent = musicEnabled
        ? "♫ MUSIC: ON"
        : "♫ MUSIC: OFF";
}



const catSounds = {
    makan: new Audio("assets/makan.mp3"),
    marah: new Audio("assets/marah.mp3"),
    mati: new Audio("assets/mati.mp3")
};

function playCatSound(type) {
    const sound = catSounds[type];

    if (!sound) return;

    sound.pause();
    sound.currentTime = 0;
    sound.volume = 0.8;
    sound.play().catch(error => {
        console.log("Audio gagal diputar:", error);
    });
}

let audioContext = null;

function initAudio() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function playTone(frequency, duration, type = "square", volume = 0.08, endFrequency = null) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
        frequency,
        audioContext.currentTime
    );

    if (endFrequency !== null) {
        oscillator.frequency.exponentialRampToValueAtTime(
            Math.max(1, endFrequency),
            audioContext.currentTime + duration
        );
    }

    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playSfx(name) {
    if (!audioContext) return;

    switch (name) {

        case "countdown":
            playTone(550, 0.13, "square", 0.07, 450);
            break;

        case "go":
            playTone(500, 0.15, "square", 0.08, 800);
            setTimeout(() => {
                playTone(800, 0.25, "square", 0.08, 1100);
            }, 100);
            break;

        case "jump":
            playTone(300, 0.16, "sine", 0.07, 650);
            break;

        case "fish":
            playTone(700, 0.12, "sine", 0.08, 1000);
            setTimeout(() => {
                playTone(1100, 0.18, "sine", 0.06, 1400);
            }, 75);
            break;

        case "shield":
            playTone(250, 0.35, "sawtooth", 0.06, 900);
            setTimeout(() => {
                playTone(900, 0.2, "sine", 0.06, 1200);
            }, 120);
            break;

        case "magnet":
            playTone(350, 0.3, "triangle", 0.06, 1000);
            setTimeout(() => {
                playTone(650, 0.25, "sine", 0.05, 1200);
            }, 120);
            break;

        case "death":
            playTone(400, 0.5, "sawtooth", 0.08, 90);
            setTimeout(() => {
                playTone(150, 0.5, "triangle", 0.06, 55);
            }, 250);
            break;
    }
}

canvas.width = 360;
canvas.height = 640;

let player = {
    x: 90,
    y: 470,
    side: 0,
    size: 30
};

let obstacles = [];
let fishes = [];
let powerups = [];

let powerupSpawnTimer = 0;

let celebration = false;
let celebrationTimer = 0;
let magnetTimer = 0;
let shieldActive = false;
let catExpression = "normal";
let expressionTimer = 0;
let particles = [];
let fishSpawnTimer = 0;
let score = 0;
let fish = 0;
let highScore = Number(localStorage.getItem("meowBeatHighScore")) || 0;
let newRecord = false;
let recordAnimation = 0;
let previousHighScore = highScore;
let bestFish = Number(localStorage.getItem("meowBeatBestFish")) || 0;
let level = 1;
let baseSpeed = 3;
let speed = 3;
let spawnTimer = 0;
let animation = 0;
let gameRunning = false;
let gameOver = false;
let lastTime = 0;


/* ==============================
   OYEN SPRITE ANIMATION SYSTEM
============================== */

const OYEN_FRAME_SIZE = 64;
const OYEN_DRAW_SIZE = 52;

const oyenAnimations = {
    idle:   { frames: 4, speed: 12, loop: true },
    run:    { frames: 6, speed: 8, loop: true },
    jump:   { frames: 4, speed: 8, loop: false },
    eat:    { frames: 4, speed: 7, loop: false },
    shield: { frames: 4, speed: 9, loop: true },
    death:  { frames: 5, speed: 10, loop: false }
};

const oyenSprites = {};

const spriteNames = [
    "idle",
    "run",
    "jump",
    "eat",
    "shield",
    "death"
];

spriteNames.forEach(name => {
    const img = new Image();

    img.loaded = false;
    img.failed = false;

    img.onload = () => {
        img.loaded =
            img.naturalWidth >=
            OYEN_FRAME_SIZE * oyenAnimations[name].frames &&
            img.naturalHeight >= OYEN_FRAME_SIZE;

        if (!img.loaded) {
            console.warn("Ukuran sprite tidak sesuai:", name);
        }
    };

    img.onerror = () => {
        img.failed = true;
        console.warn("Sprite belum tersedia:", name);
    };

    img.src = `assets/sprites/oyen-${name}.png`;

    oyenSprites[name] = img;
});

let oyenState = "idle";
let oyenFrame = 0;
let oyenFrameTimer = 0;
let oyenFacing = 1;


function setOyenAnimation(state) {
    if (!oyenAnimations[state]) return;

    if (oyenState === state) return;

    oyenState = state;
    oyenFrame = 0;
    oyenFrameTimer = 0;
}

function updateOyenAnimation(delta) {
    const config = oyenAnimations[oyenState];
    if (!config) return;

    oyenFrameTimer += delta;

    if (oyenFrameTimer >= config.speed) {
        oyenFrameTimer -= config.speed;
        oyenFrame++;

        if (oyenFrame >= config.frames) {
            if (config.loop) {
                oyenFrame = 0;
            } else {
                oyenFrame = config.frames - 1;

                if (oyenState === "eat") {
                    setOyenAnimation(
                        shieldActive ? "shield" : "idle"
                    );
                }
            }
        }
    }
}


function drawBackground() {
    // Langit malam
    ctx.fillStyle = "#29204e";
    ctx.fillRect(0, 0, 360, 640);

    // Bintang di langit
    for (let i = 0; i < 24; i++) {
        const x = (i * 71 + 13) % 360;
        const y = (i * 113 + 25) % 640;

        ctx.fillStyle = "#ffd77e";
        ctx.fillRect(x, y, 3, 3);
    }

    // Bangunan kiri dan kanan
    ctx.fillStyle = "#59416e";
    ctx.fillRect(0, 0, 55, 640);
    ctx.fillRect(305, 0, 55, 640);

    // Detail dinding
    ctx.fillStyle = "#76547d";

    for (let y = -40; y < 680; y += 100) {
        ctx.fillRect(0, y, 55, 4);
        ctx.fillRect(305, y, 55, 4);
    }

    // Jendela kiri dan kanan
    const offset = (animation * 2) % 160;

    for (let y = -160 + offset; y < 700; y += 160) {
        // Jendela kiri
        ctx.fillStyle = "#30264e";
        ctx.fillRect(10, y, 32, 42);

        ctx.fillStyle = "#ffd77e";
        ctx.fillRect(14, y + 5, 24, 30);

        ctx.fillStyle = "#59416e";
        ctx.fillRect(25, y + 5, 4, 30);
        ctx.fillRect(10, y + 18, 32, 4);

        // Balkon kiri
        ctx.fillStyle = "#b77b68";
        ctx.fillRect(5, y + 42, 42, 5);
        ctx.fillRect(9, y + 32, 3, 10);
        ctx.fillRect(20, y + 32, 3, 10);
        ctx.fillRect(31, y + 32, 3, 10);
        ctx.fillRect(42, y + 32, 3, 10);

        // Jendela kanan
        ctx.fillStyle = "#30264e";
        ctx.fillRect(318, y, 32, 42);

        ctx.fillStyle = "#ffd77e";
        ctx.fillRect(322, y + 5, 24, 30);

        ctx.fillStyle = "#59416e";
        ctx.fillRect(333, y + 5, 4, 30);
        ctx.fillRect(318, y + 18, 32, 4);

        // Balkon kanan
        ctx.fillStyle = "#b77b68";
        ctx.fillRect(313, y + 42, 42, 5);
        ctx.fillRect(317, y + 32, 3, 10);
        ctx.fillRect(328, y + 32, 3, 10);
        ctx.fillRect(339, y + 32, 3, 10);
        ctx.fillRect(350, y + 32, 3, 10);
    }

    // Pembatas jalur permainan
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(179, 0, 2, 640);

    // Jalan tengah
    ctx.fillStyle = "rgba(20, 15, 40, 0.12)";
    ctx.fillRect(55, 0, 250, 640);
}

    
function drawCat() {
    const sprite = oyenSprites[oyenState];

    if (sprite && sprite.loaded) {
        const frameX = oyenFrame * OYEN_FRAME_SIZE;

        ctx.save();

        ctx.translate(player.x, player.y);
        ctx.scale(oyenFacing, 1);

        ctx.imageSmoothingEnabled = false;

        ctx.drawImage(
            sprite,
            frameX,
            0,
            OYEN_FRAME_SIZE,
            OYEN_FRAME_SIZE,
            -OYEN_DRAW_SIZE / 2,
            -OYEN_DRAW_SIZE / 2,
            OYEN_DRAW_SIZE,
            OYEN_DRAW_SIZE
        );

        ctx.restore();
        return;
    }

    // Gambar Oyen prosedural lama tetap di bawah sini.

    const x = player.x;
    const y = player.y;

    // Animasi badan
    const bob = jumping ? 0 : Math.sin(animation * 2) * 2;
    const stretch = jumping
        ? Math.sin(jumpProgress * Math.PI)
        : 0;

    // Kedipan mata
    const blink = Math.sin(animation * 0.7) > 0.97;

    // Gerakan kaki ketika melompat
    const legMove = jumping
        ? Math.sin(jumpProgress * Math.PI * 2) * 4
        : Math.sin(animation * 3) * 1.5;

    ctx.save();
    ctx.translate(x, y + bob);

    // Badan sedikit meregang ketika melompat
    ctx.scale(
        1 - stretch * 0.06,
        1 + stretch * 0.12
    );

    // =====================
    // EKOR OYEN
    // =====================
    ctx.save();
    ctx.translate(10, 7);
    ctx.rotate(Math.sin(animation * 2.5) * 0.45);

    ctx.fillStyle = "#f49a3c";
    ctx.fillRect(0, -3, 14, 6);
    ctx.fillRect(10, -7, 7, 7);

    // Ujung ekor
    ctx.fillStyle = "#d97724";
    ctx.fillRect(14, -7, 5, 7);

    ctx.restore();

    // =====================
    // TELINGA
    // =====================
    ctx.fillStyle = "#f49a3c";
    ctx.fillRect(-14, -25, 10, 14);
    ctx.fillRect(5, -25, 10, 14);

    // Bagian dalam telinga
    ctx.fillStyle = "#ffb0a0";
    ctx.fillRect(-12, -22, 5, 7);
    ctx.fillRect(7, -22, 5, 7);

    // =====================
    // BADAN
    // =====================
    ctx.fillStyle = "#f49a3c";
    ctx.fillRect(-14, -12, 28, 25);

    // Corak belang kucing oren
    ctx.fillStyle = "#d97724";
    ctx.fillRect(-8, -12, 3, 5);
    ctx.fillRect(3, -12, 3, 5);

    // Perut
    ctx.fillStyle = "#ffe0a0";
    ctx.fillRect(-9, 3, 18, 10);

    // =====================
    // KAKI
    // =====================
    ctx.fillStyle = "#e88732";

    ctx.fillRect(
        -12,
        10 + legMove,
        9,
        6
    );

    ctx.fillRect(
        3,
        10 - legMove,
        9,
        6
    );

    // =====================
    // WAJAH
    // =====================
    ctx.fillStyle = "#ffe0a0";
    ctx.fillRect(-11, -15, 22, 15);

    // Pipi
    ctx.fillStyle = "#ffaaa0";
    ctx.fillRect(-11, -5, 4, 3);
    ctx.fillRect(7, -5, 4, 3);

    // Warna mata dan mulut
    ctx.fillStyle = "#39233e";

    // =====================
    // EKSPRESI NORMAL
    // =====================
    if (catExpression === "normal") {
        if (blink) {
            ctx.fillRect(-7, -10, 4, 2);
            ctx.fillRect(4, -10, 4, 2);
        } else {
            ctx.fillRect(-7, -12, 4, 5);
            ctx.fillRect(4, -12, 4, 5);
        }

        ctx.fillRect(-2, -4, 4, 3);
    }

    // =====================
    // EKSPRESI HAPPY
    // =====================
    else if (catExpression === "makan") {
        ctx.fillRect(-8, -9, 5, 2);
        ctx.fillRect(3, -9, 5, 2);

        ctx.fillRect(-3, -4, 6, 4);
        ctx.fillRect(-4, -1, 8, 2);
    }

    // =====================
    // EKSPRESI ANGRY
    // =====================
    else if (catExpression === "marah") {
        ctx.fillRect(-8, -13, 6, 2);
        ctx.fillRect(2, -13, 6, 2);

        ctx.fillRect(-7, -10, 4, 5);
        ctx.fillRect(4, -10, 4, 5);

        ctx.fillRect(-3, -3, 6, 3);
    }

    // =====================
    // EKSPRESI SAD
    // =====================
    else if (catExpression === "mati") {
        ctx.fillRect(-8, -13, 6, 2);
        ctx.fillRect(2, -13, 6, 2);

        ctx.fillRect(-7, -10, 4, 5);
        ctx.fillRect(4, -10, 4, 5);

        // Mulut sedih
        ctx.fillRect(-3, -1, 6, 2);
        ctx.fillRect(-4, 1, 2, 2);
        ctx.fillRect(2, 1, 2, 2);
    }

    ctx.restore();
}


function drawObstacle(obstacle) {
    const x = obstacle.x;
    const y = obstacle.y;

    // Rintangan segitiga lama
    if (obstacle.type === "spike") {
        ctx.fillStyle = "#f36f83";

        ctx.beginPath();
        ctx.moveTo(x - 17, y + 15);
        ctx.lineTo(x, y - 15);
        ctx.lineTo(x + 17, y + 15);
        ctx.closePath();
        ctx.fill();

        return;
    }

    // Rintangan emak-emak menyiram air
    if (obstacle.type === "water") {
        const leftSide = obstacle.side === 0;
        const womanX = leftSide ? 35 : 325;

        // Balkon
        ctx.fillStyle = "#b77b68";
        ctx.fillRect(womanX - 19, y - 25, 38, 5);

        // Badan emak-emak
        ctx.fillStyle = "#8e5caa";
        ctx.fillRect(womanX - 8, y - 42, 16, 20);

        // Kepala
        ctx.fillStyle = "#f5bd91";
        ctx.fillRect(womanX - 7, y - 57, 14, 14);

        // Rambut
        ctx.fillStyle = "#39233e";
        ctx.fillRect(womanX - 8, y - 61, 16, 7);
        ctx.fillRect(womanX - 10, y - 55, 4, 10);

        // Mata
        ctx.fillStyle = "#30213a";
        ctx.fillRect(womanX - 4, y - 51, 2, 2);
        ctx.fillRect(womanX + 3, y - 51, 2, 2);

        // Tangan mengangkat ember
        ctx.fillStyle = "#f5bd91";

        if (leftSide) {
            ctx.fillRect(womanX + 5, y - 42, 15, 4);
        } else {
            ctx.fillRect(womanX - 20, y - 42, 15, 4);
        }

        // Ember
        const bucketX = leftSide ? womanX + 17 : womanX - 23;

        ctx.fillStyle = "#55c7e8";
        ctx.fillRect(bucketX, y - 49, 12, 10);

        // Air jatuh di jalur
        ctx.fillStyle = "#72e6ff";

        ctx.fillRect(x - 7, y - 10, 5, 12);
        ctx.fillRect(x + 3, y - 3, 5, 14);
        ctx.fillRect(x - 2, y + 9, 5, 13);

        // Cipratan air
        ctx.fillRect(x - 16, y + 19, 8, 4);
        ctx.fillRect(x + 9, y + 20, 8, 4);
        ctx.fillRect(x - 4, y + 25, 8, 4);
    }
    // Rintangan ranting pohon
if (obstacle.type === "branch") {
    const leftSide = obstacle.side === 0;

    // Batang utama ranting
    ctx.fillStyle = "#70452d";

    if (leftSide) {
        ctx.fillRect(35, y - 5, 65, 9);
        ctx.fillRect(65, y - 15, 8, 18);
    } else {
        ctx.fillRect(260, y - 5, 65, 9);
        ctx.fillRect(287, y - 15, 8, 18);
    }

    // Daun bagian atas
    ctx.fillStyle = "#39834b";

    if (leftSide) {
        ctx.fillRect(48, y - 18, 18, 12);
        ctx.fillRect(68, y - 25, 20, 14);
        ctx.fillRect(83, y - 14, 16, 12);
    } else {
        ctx.fillRect(294, y - 18, 18, 12);
        ctx.fillRect(272, y - 25, 20, 14);
        ctx.fillRect(261, y - 14, 16, 12);
    }

    // Highlight daun
    ctx.fillStyle = "#70bd59";

    if (leftSide) {
        ctx.fillRect(53, y - 17, 8, 4);
        ctx.fillRect(73, y - 24, 9, 4);
    } else {
        ctx.fillRect(299, y - 17, 8, 4);
        ctx.fillRect(277, y - 24, 9, 4);
    }

    // Detail batang
    ctx.fillStyle = "#a16a42";

    if (leftSide) {
        ctx.fillRect(45, y - 3, 35, 3);
    } else {
        ctx.fillRect(280, y - 3, 35, 3);
    }
}

// Rintangan jemuran pakaian
// Rintangan jemuran yang bisa dihindari
if (obstacle.type === "clothesline") {
    const leftSide = obstacle.side === 0;

    const startX = leftSide ? 35 : 253;
    const endX = leftSide ? 107 : 325;

    // Tali jemuran
    ctx.strokeStyle = "#d8c7a4";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(startX, y - 20);
    ctx.lineTo(endX, y - 20);
    ctx.stroke();

    // Kaus merah
    ctx.fillStyle = "#e95c65";

    if (leftSide) {
        ctx.fillRect(55, y - 13, 24, 25);
        ctx.fillRect(49, y - 10, 7, 12);
        ctx.fillRect(79, y - 10, 7, 12);
    } else {
        ctx.fillRect(281, y - 13, 24, 25);
        ctx.fillRect(275, y - 10, 7, 12);
        ctx.fillRect(305, y - 10, 7, 12);
    }

    // Celana biru
    ctx.fillStyle = "#568fd1";

    if (leftSide) {
        ctx.fillRect(83, y - 13, 20, 18);
        ctx.fillRect(83, y + 3, 9, 15);
        ctx.fillRect(94, y + 3, 9, 15);
    } else {
        ctx.fillRect(257, y - 13, 20, 18);
        ctx.fillRect(257, y + 3, 9, 15);
        ctx.fillRect(268, y + 3, 9, 15);
    }

    // Gantungan
    ctx.fillStyle = "#b7b7b7";

    if (leftSide) {
        ctx.fillRect(65, y - 19, 2, 7);
        ctx.fillRect(91, y - 19, 2, 7);
    } else {
        ctx.fillRect(291, y - 19, 2, 7);
        ctx.fillRect(265, y - 19, 2, 7);
    }


    }

    // =================================
    // RINTANGAN ATAP MENJOROK
    // =================================
    if (obstacle.type === "roof") {
        const leftSide = obstacle.side === 0;

        const startX = leftSide ? 35 : 235;
        const endX = leftSide ? 125 : 325;

        // Badan atap
        ctx.fillStyle = "#8b4540";
        ctx.fillRect(startX, y - 15, 90, 10);

        // Genteng
        ctx.fillStyle = "#c56b50";

        for (let i = 0; i < 6; i++) {
            ctx.fillRect(startX + i * 15, y - 19, 13, 5);
        }

        // Bagian depan atap
        ctx.fillStyle = "#63352f";
        ctx.fillRect(startX, y - 5, 90, 8);

        // Ujung atap
        ctx.fillStyle = "#e5a16c";

        if (leftSide) {
            ctx.fillRect(endX - 5, y - 15, 5, 13);
        } else {
            ctx.fillRect(startX, y - 15, 5, 13);
        }
    }

    // =================================
    // RINTANGAN KABEL LISTRIK
    // =================================
    if (obstacle.type === "wire") {
        const leftSide = obstacle.side === 0;

        const startX = leftSide ? 35 : 235;
        const endX = leftSide ? 135 : 325;

        // Penyangga kabel
        ctx.fillStyle = "#55515e";
        ctx.fillRect(leftSide ? 38 : 320, y - 24, 5, 20);

        // Kabel utama
        ctx.strokeStyle = "#252332";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.moveTo(startX, y - 20);
        ctx.quadraticCurveTo(
            leftSide ? 90 : 270,
            y + 15,
            endX,
            y - 12
        );
        ctx.stroke();

        // Highlight kabel
        ctx.strokeStyle = "#77717c";
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(startX, y - 21);
        ctx.quadraticCurveTo(
            leftSide ? 90 : 270,
            y + 14,
            endX,
            y - 13
        );
        ctx.stroke();

        // Isolator kabel
        ctx.fillStyle = "#d6b65c";
        ctx.fillRect(leftSide ? 55 : 300, y - 20, 5, 5);
        ctx.fillRect(leftSide ? 115 : 240, y - 12, 5, 5);
    }

} // Penutup drawObstacle()


function drawFish(fish) {
    let x = fish.x;
    let y = fish.y;

    ctx.fillStyle = "#ffd447";

    // Badan ikan
    ctx.fillRect(x - 10, y - 5, 17, 10);

    // Ekor
    ctx.fillRect(x + 7, y - 9, 6, 5);
    ctx.fillRect(x + 7, y + 4, 6, 5);

    // Mata
    ctx.fillStyle = "#39233e";
    ctx.fillRect(x - 5, y - 2, 3, 3);
}


function drawPowerup(item) {
    ctx.font = "24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let emoji = item.type === "magnet"
        ? "🧲"
        : "🛡️";

    ctx.fillText(emoji, item.x, item.y);
}


function collectPowerup(item) {
    item.collected = true;

    if (item.type === "magnet") {
        magnetTimer = 480;

        // Suara magnet aktif
        playSfx("magnet");
    }

    if (item.type === "shield") {
    shieldActive = true;
    playCatSound("marah");

    setOyenAnimation("shield");
    catExpression = "marah";
    expressionTimer = 120;
}
}

function createFishEffect(x, y) {
    for (let i = 0; i < 8; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 25
        });
    }
}

function updateParticles(delta) {
    particles.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.life -= delta;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.fillStyle = "#ffe36e";
        ctx.fillRect(p.x, p.y, 4, 4);
    });
}


let jumping = false;
let jumpProgress = 0;
let jumpStartX = 90;
let jumpTargetX = 270;

function switchSide() {
    if (!gameRunning || jumping) return;

    playSfx("jump");

    jumping = true;
    jumpProgress = 0;

    jumpStartX = player.x;
    jumpTargetX = player.side === 0 ? 270 : 90;

    oyenFacing = jumpTargetX > jumpStartX ? 1 : -1;

    player.side = 1 - player.side;

    setOyenAnimation("jump");
}

function updateJump(delta) {
    if (!jumping) return;

    jumpProgress += 0.055 * delta;

    if (jumpProgress >= 1) {
        jumpProgress = 1;
        jumping = false;

        setOyenAnimation(
            shieldActive ? "shield" : "idle"
        );
    }

    let t = jumpProgress;

    player.x = jumpStartX + (jumpTargetX - jumpStartX) * t;
    player.y = 470 - Math.sin(t * Math.PI) * 95;
}

let lastObstacleSide = -1;
let sameSideCount = 0;


function isSafePosition(side, spawnY = -30) {
    const minDistance = 120;

    // Cek segitiga
    const obstacleSafe = !obstacles.some(item =>
        item.side === side &&
        Math.abs(item.y - spawnY) < minDistance
    );

    // Cek ikan
    const fishSafe = !fishes.some(item =>
        item.side === side &&
        Math.abs(item.y - spawnY) < minDistance
    );

    // Cek power-up lain
    const powerupSafe = !powerups.some(item =>
        item.side === side &&
        Math.abs(item.y - spawnY) < minDistance
    );

    return obstacleSafe && fishSafe && powerupSafe;
}


function getAvailableObstacleTypes() {
    if (level < 5) {
        return ["spike"];
    }

    if (level < 10) {
        return ["spike", "branch"];
    }

    if (level < 15) {
        return ["spike", "branch", "clothesline"];
    }

    if (level < 20) {
        return ["spike", "branch", "clothesline", "roof"];
    }

    if (level < 25) {
        return ["spike", "branch", "clothesline", "roof", "wire"];
    }

    return [
        "spike",
        "branch",
        "clothesline",
        "roof",
        "wire",
        "water"
    ];
}


function createObstacle() {
    let sides = Math.random() < 0.5
        ? [0, 1]
        : [1, 0];

    for (let side of sides) {
        if (isSafePosition(side)) {

            const availableTypes = getAvailableObstacleTypes();

            const randomIndex = Math.floor(
                Math.random() * availableTypes.length
            );

            const type = availableTypes[randomIndex];

            obstacles.push({
                x: side === 0 ? 90 : 270,
                y: -30,
                side: side,
                type: type,
                passed: false
            });

            return;
        }
    }
}


function createFish() {
    let sides = Math.random() < 0.5
        ? [0, 1]
        : [1, 0];

    for (let side of sides) {
        if (isSafePosition(side)) {
            fishes.push({
                x: side === 0 ? 90 : 270,
                y: -30,
                side: side,
                collected: false
            });

            return;
        }
    }
}


function createPowerup() {
    let sides = Math.random() < 0.5
        ? [0, 1]
        : [1, 0];

    for (let side of sides) {
        if (isSafePosition(side)) {
            let type = Math.random() < 0.5
                ? "magnet"
                : "shield";

            powerups.push({
                x: side === 0 ? 90 : 270,
                y: -30,
                side: side,
                type: type,
                collected: false
            });

            return;
        }
    }
}


function checkCollision(obstacle) {
    let distanceX = Math.abs(obstacle.x - player.x);
    let distanceY = Math.abs(obstacle.y - player.y);

    // Jemuran, atap, dan kabel
    // hanya berbahaya di sisi tempat rintangan berada
    if (
        obstacle.type === "clothesline" ||
        obstacle.type === "roof" ||
        obstacle.type === "wire"
    ) {
        const sameSide = obstacle.side === player.side;
        return sameSide && distanceY < 35;
    }

    // Rintangan lainnya
    return distanceX < 25 && distanceY < 25;
}

function update(delta) {
    if (!gameRunning) return;

    animation += 0.1 * delta;

    // Update animasi Oyen
    updateOyenAnimation(delta);

    updateJump(delta);
    updateParticles(delta);

    spawnTimer -= delta;

    fishSpawnTimer -= delta;

    if (fishSpawnTimer <= 0) {
    createFish();
    fishSpawnTimer = Math.max(
    90,
    110 - (level - 1) * 3
    ) + Math.random() * 80;
    }
    powerupSpawnTimer -= delta;

if (powerupSpawnTimer <= 0) {
    createPowerup();
    powerupSpawnTimer = 500 + Math.random() * 300;
}

    
    if (spawnTimer <= 0) {
    createObstacle();

    // Semakin tinggi level, semakin cepat spawn
    spawnTimer = Math.max(
        45,
        75 - (level - 1) * 3
    );
    }


    obstacles.forEach(obstacle => {
        obstacle.y += speed * delta;

        if (checkCollision(obstacle)) {
    if (shieldActive) {
    shieldActive = false;

    obstacle.y = 700;

    createFishEffect(player.x, player.y);

    if (oyenState === "shield") {
        setOyenAnimation(
            jumping ? "jump" : "idle"
        );
    }
    }else {
        endGame();
        return;
    }
}

        if (!obstacle.passed && obstacle.y > player.y + 25) {
            obstacle.passed = true;
            score++;

            scoreElement.textContent = score;
        }
    });

    
fishes.forEach(item => {
    item.y += speed * delta;

    let distanceX = Math.abs(item.x - player.x);
    let distanceY = Math.abs(item.y - player.y);

    if (
        !item.collected &&
        distanceX < 25 &&
        distanceY < 25
    ) {
        item.collected = true;
            fish++;

        fishElement.textContent = fish;

        createFishEffect(item.x, item.y);

        playCatSound("makan");
        catExpression = "makan";
        expressionTimer = 60;
        setOyenAnimation("eat");
    }
});

if (magnetTimer > 0) {
    magnetTimer -= delta;

    fishes.forEach(item => {
        if (item.collected) return;

        let distanceX = Math.abs(item.x - player.x);
        let distanceY = Math.abs(item.y - player.y);

        if (distanceX < 120 && distanceY < 120) {
            item.collected = true;
            fish++;

            fishElement.textContent = fish;

            createFishEffect(item.x, item.y);
            catExpression = "makan";
            expressionTimer = 60;
            setOyenAnimation("eat");
        }
    });

    fishes = fishes.filter(
        item => item.y < 680 && !item.collected
    );
}

fishes = fishes.filter(
    item => item.y < 680 && !item.collected
);

if (expressionTimer > 0) {
    expressionTimer--;
} else if (catExpression !== "mati") {
    catExpression = "normal";
}

powerups.forEach(item => {
    item.y += speed * delta;

    let distanceX = Math.abs(item.x - player.x);
    let distanceY = Math.abs(item.y - player.y);

    if (
        !item.collected &&
        distanceX < 25 &&
        distanceY < 25
    ) {
        collectPowerup(item);
        createFishEffect(item.x, item.y);
    }
});

powerups = powerups.filter(
    item => item.y < 680 && !item.collected
);

    obstacles = obstacles.filter(
        obstacle => obstacle.y < 680
    );

    updateDifficulty();
}


function updateDifficulty() {
    // Level naik setiap 10 skor
    level = Math.floor(score / 10) + 1;

    // Kecepatan meningkat setiap level
    speed = Math.min(3 + (level - 1) * 0.5, 8);
}



function draw() {
    // Gambar background terlebih dahulu
    drawBackground();

    // Gambar objek game
    obstacles.forEach(drawObstacle);
    fishes.forEach(drawFish);
    powerups.forEach(drawPowerup);
    drawParticles();
    drawCat();

        // Indikator shield
        if (shieldActive) {
        ctx.strokeStyle = "#72e6ff";
        ctx.lineWidth = 4;

        ctx.beginPath();
        ctx.arc(player.x, player.y, 25, 0, Math.PI * 2);
        ctx.stroke();
        }

    // Indikator magnet
    if (magnetTimer > 0) {
        ctx.fillStyle = "#ffd447";
        ctx.font = "bold 14px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            "MAGNET " + Math.ceil(magnetTimer / 60) + "s",
            180,
            35
        );
    }

    // LEVEL
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("LEVEL " + level, 180, 75);

    // HIGH SCORE
    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 14px Arial";
    ctx.fillText("BEST: " + highScore, 180, 100);
}


function loop(timestamp) {
    if (!gameRunning) return;

    let delta = lastTime
        ? Math.min((timestamp - lastTime) / 16.67, 2)
        : 1;

    lastTime = timestamp;

    update(delta);
    draw();

    if (gameRunning) {
        requestAnimationFrame(loop);
    }
}


function playMeow() {
    try {
        if (!audioContext) {
            audioContext = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";

        oscillator.frequency.setValueAtTime(
            650,
            audioContext.currentTime
        );

        oscillator.frequency.exponentialRampToValueAtTime(
            950,
            audioContext.currentTime + 0.09
        );

        oscillator.frequency.exponentialRampToValueAtTime(
            420,
            audioContext.currentTime + 0.3
        );

        gain.gain.setValueAtTime(
            0.001,
            audioContext.currentTime
        );

        gain.gain.linearRampToValueAtTime(
            0.18,
            audioContext.currentTime + 0.04
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.35
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.36);

    } catch (error) {
        console.log("Audio tidak tersedia:", error);
    }
}


function saveRecords() {
    let isNewRecord = score > highScore;

    if (isNewRecord) {
        highScore = score;
        localStorage.setItem("meowBeatHighScore", highScore);
    }

    if (fish > bestFish) {
        bestFish = fish;
        localStorage.setItem("meowBeatBestFish", bestFish);
    }

    return isNewRecord;
}


function drawCelebration() {
    if (!celebration) return;

    celebrationTimer--;

    // Background selebrasi transparan
    ctx.fillStyle = "rgba(20, 10, 40, 0.55)";
    ctx.fillRect(35, 180, 290, 230);

    // Judul
    let pulse = 1 + Math.sin(celebrationTimer * 0.15) * 0.12;

    ctx.save();
    ctx.translate(180, 225);
    ctx.scale(pulse, pulse);

    ctx.textAlign = "center";
    ctx.font = "bold 23px Arial";
    ctx.fillStyle = "#ffd447";
    ctx.shadowColor = "#ff8c42";
    ctx.shadowBlur = 15;

    ctx.fillText("NEW RECORD!", 0, 0);
    ctx.restore();

    // Confetti
    for (let i = 0; i < 35; i++) {
        let x = (i * 47 + celebrationTimer * 2) % 360;
        let y = (i * 31 + celebrationTimer * 4) % 640;

        ctx.fillStyle = ["#ffd447", "#ff7895", "#72e6ff", "#ffffff"][i % 4];
        ctx.fillRect(x, y, 5, 5);
    }

    // Oyen selebrasi
    ctx.font = "65px Arial";
    ctx.textAlign = "center";
    ctx.fillText("😻", 180, 325);

    ctx.font = "bold 17px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("BEST: " + highScore, 180, 370);

    if (celebrationTimer <= 0) {
        celebration = false;
    }
}


function resetRecords() {
    highScore = 0;
    bestFish = 0;

    localStorage.removeItem("meowBeatHighScore");
    localStorage.removeItem("meowBeatBestFish");

    newRecord = false;
    recordAnimation = 0;

    draw();
}


function drawNewRecord() {
    if (!newRecord) return;

    recordAnimation--;

    let pulse = 1 + Math.sin(recordAnimation * 0.2) * 0.12;

    ctx.save();

    ctx.textAlign = "center";

    // Tulisan NEW HIGH SCORE
    ctx.translate(180, 145);
    ctx.scale(pulse, pulse);

    ctx.fillStyle = "#ffd447";
    ctx.font = "bold 22px Arial";

    ctx.shadowColor = "#ff9f43";
    ctx.shadowBlur = 15;

    ctx.fillText("NEW RECORD!", 0, 0);

    ctx.restore();

    if (recordAnimation <= 0) {
        newRecord = false;
    }
}


function startGame() {
    if (gameRunning) return;

    initAudio();

    // Ganti target musik ke gameplay
musicTarget = "gameplay";
stopBGM();

    // Reset permainan
    Math.random();

    oyenState = "idle";
    oyenFrame = 0;
    oyenFrameTimer = 0;

    catExpression = "normal";
    expressionTimer = 0;

    score = 0;
    fish = 0;

    newRecord = false;
    recordAnimation = 0;

    celebration = false;
    celebrationTimer = 0;

    level = 1;
    speed = baseSpeed;

    updateDifficulty();

    spawnTimer = 50;
    obstacles = [];
    lastObstacleSide = -1;
    sameSideCount = 0;

    fishes = [];
    particles = [];
    powerups = [];

    powerupSpawnTimer = 300;
    magnetTimer = 0;
    shieldActive = false;
    fishSpawnTimer = 80;

    player.side = 0;
    player.x = 90;

    oyenFacing = 1;

    gameOver = false;
    gameRunning = false;

    jumping = false;
    jumpProgress = 0;
    setOyenAnimation("idle");
    player.y = 470;

    scoreElement.textContent = score;
    fishElement.textContent = fish;

    // Transisi menu
    menu.classList.remove("hidden");
    menu.classList.add("menu-exit");

    setTimeout(function() {

        menu.classList.add("hidden");
        menu.classList.remove("menu-exit");

        gameUI.classList.remove("hidden");

        // Buat tempat countdown
        const countdown = document.createElement("div");
        countdown.id = "countdownOverlay";

        gameContainer.appendChild(countdown);

        // Urutan hitungan
        const numbers = ["3", "2", "1", "GO!"];

        let index = 0;

        function showCountdown() {

            if (index >= numbers.length) {
                countdown.remove();

                // Gameplay baru dimulai sekarang
gameRunning = true;
lastTime = 0;

// Putar musik gameplay
playBGM("gameplay");

requestAnimationFrame(loop);
return;
            }

            const number = numbers[index];

            if (number === "GO!") {
                playSfx("go");
            } else {
                playSfx("countdown");
            }

            countdown.innerHTML = "";

            const text = document.createElement("div");
            text.className = "countdown-number";

            if (number === "GO!") {
                text.classList.add("go");
            }

            text.textContent = number;

            countdown.appendChild(text);

            index++;

            setTimeout(showCountdown, 700);
        }

        showCountdown();

    }, 650);
}

function playDeathAnimation() {
    let deathLastTime = 0;

    function deathLoop(timestamp) {
        const delta = deathLastTime
            ? Math.min((timestamp - deathLastTime) / 16.67, 2)
            : 1;

        deathLastTime = timestamp;

        updateOyenAnimation(delta);
        draw();

        if (oyenFrame < oyenAnimations.death.frames - 1) {
            requestAnimationFrame(deathLoop);
        }
    }

    requestAnimationFrame(deathLoop);
}

function endGame() {
    if (!gameRunning) return;

    // Simpan rekor
    // Simpan rekor
    const isNewRecord = saveRecords();

// Suara Game Over
    playCatSound("mati");
    catExpression = "mati";

    setOyenAnimation("death");

    gameRunning = false;
    gameOver = true;

    // Hentikan musik gameplay
stopBGM();
musicTarget = "gameover";
playBGM("gameover");

playDeathAnimation();

    gameUI.classList.add("hidden");

    // Tampilkan layar Game Over
    menu.classList.remove("hidden");

    // Buat confetti
    let confetti = "";

    for (let i = 0; i < 35; i++) {
        let delay = Math.random() * 2;
        let left = Math.random() * 100;

        confetti += `
            <span class="confetti"
                style="left:${left}%; animation-delay:${delay}s">
            </span>
        `;
    }

    menu.innerHTML = `
        <div class="menu-box gameover-box">

            ${confetti}

            <div class="gameover-title">
                GAME OVER
            </div>

            ${isNewRecord ? `
                <div class="new-record">
                    ✨ NEW HIGH SCORE! ✨
                </div>
            ` : ""}

            <div class="victory-cat">
                ${isNewRecord ? "😻" : "😿"}
            </div>

            <div class="result-score">
                SCORE
                <strong>${score}</strong>
            </div>

            <div class="record-info">
                <div>
                    <span>🏆 BEST SCORE</span>
                    <strong>${highScore}</strong>
                </div>

                <div>
                    <span>🐟 FISH COLLECTED</span>
                    <strong>${fish}</strong>
                </div>

                <div>
                    <span>🐟 BEST FISH</span>
                    <strong>${bestFish}</strong>
                </div>
            </div>

            <button id="restartButton">
                PLAY AGAIN
            </button>

        </div>
    `;

    document.getElementById("restartButton")
    .addEventListener("click", startGame);
}

function endGameDisplayAfterReset() {
    const recordInfo = document.querySelector(".record-info");

    if (recordInfo) {
        recordInfo.innerHTML = `
            <div>
                <span>🏆 BEST SCORE</span>
                <strong>0</strong>
            </div>

            <div>
                <span>🐟 FISH COLLECTED</span>
                <strong>${fish}</strong>
            </div>

            <div>
                <span>🐟 BEST FISH</span>
                <strong>0</strong>
            </div>
        `;
    }

    const newRecordText = document.querySelector(".new-record");

    if (newRecordText) {
        newRecordText.remove();
    }
}

// KONTROL GERAK OYEN
canvas.addEventListener("pointerdown", function(event) {
    event.preventDefault();
    switchSide();
});

// Kontrol keyboard PC
document.addEventListener("keydown", function(event) {
    if (
        event.code === "Space" ||
        event.code === "ArrowLeft" ||
        event.code === "ArrowRight"
    ) {
        event.preventDefault();
        switchSide();
    }
});

// Tombol mulai
startButton.addEventListener("click", startGame);


// Tombol reset record di menu utama dan Game Over
document.addEventListener("click", function(event) {

    const buttonId = event.target.id;

    if (
        buttonId === "resetRecordButton" ||
        buttonId === "resetGameRecord"
    ) {
        if (confirm("Yakin ingin menghapus semua rekor?")) {

            resetRecords();

            // Jika tombol berasal dari layar Game Over
            if (buttonId === "resetGameRecord") {
                endGameDisplayAfterReset();
            }

            alert("Semua rekor berhasil direset!");
        }
    }

});

// Kontrol musik
document.getElementById("musicToggleButton")
    .addEventListener("click", toggleMusic);

// Coba putar musik menu ketika halaman dibuka
playBGM("menu");

updateMusicButton();

// Gambar awal
draw();

