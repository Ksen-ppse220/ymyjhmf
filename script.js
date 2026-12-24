document.addEventListener("DOMContentLoaded", function () {
    // 1. ТАЙМЕР ДО 1 ЯНВАРЯ 2027 ГОДА
    const newYear2027 = new Date(2027, 0, 1, 0, 0, 0).getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const diff = newYear2027 - now;

        if (diff <= 0) {
            document.getElementById("days").innerText = "00";
            document.getElementById("hours").innerText = "00";
            document.getElementById("minutes").innerText = "00";
            document.getElementById("seconds").innerText = "00";
            return;
        }

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById("days").innerText = d < 10 ? "0" + d : d;
        document.getElementById("hours").innerText = h < 10 ? "0" + h : h;
        document.getElementById("minutes").innerText = m < 10 ? "0" + m : m;
        document.getElementById("seconds").innerText = s < 10 ? "0" + s : s;
    }

    setInterval(updateCountdown, 1000);
    updateCountdown();

   // 2. ИМЯ НА САНЯХ (сани теперь картинка — старые элементы SVG отключаем)
const sleighFaceImg = document.getElementById("sleighFaceImg");
const sleighNameText = document.getElementById("sleighNameText");

const photoInput = document.getElementById("photoInput");
if (photoInput && sleighFaceImg) {
    photoInput.addEventListener("change", function (event) {
        const file = event.target.files.item(0);
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
            sleighFaceImg.setAttribute("href", e.target.result);
            launchBigFireworks(5);
        };
        reader.readAsDataURL(file);
    });
}

document.getElementById("editNameBtn").addEventListener("click", function () {
    const userName = prompt("Введи своё имя для поздравления:", "");
    if (userName && userName.trim() !== "") {
        const cleanName = userName.trim();
        if (sleighNameText) sleighNameText.textContent = cleanName.toUpperCase() + " 2027";
        document.getElementById("mainGreeting").innerText = cleanName + ", с Наступающим 2027 Годом!";
        launchBigFireworks(4);
    }
});


// 3. СНЕГОПАД + ПАДАЮЩИЕ ЗВЁЗДЫ (снега много; если рядом лежит ded.png — падают Деды на парашюте)
    const snowCanvas = document.getElementById("snow-canvas");
    const snowCtx = snowCanvas.getContext("2d");
    let width = snowCanvas.width = window.innerWidth;
    let height = snowCanvas.height = window.innerHeight;

    const SNOW_COUNT = Math.min(700, Math.max(420, Math.round(width / 2)));
    const SANTA_COUNT = 16; // сколько «Дедов с парашютом» падает, если картинка загрузилась
    const flakes = Array.from({ length: SNOW_COUNT }, function () {
        const r = Math.random() * 3.8 + 1;
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            r: r,
            speedY: (r / 4.8) * (Math.random() * 0.9 + 0.7),
            speedX: Math.random() * 0.9 - 0.45,
            sway: Math.random() * Math.PI * 2,
            swaySpeed: Math.random() * 0.02 + 0.008
        };
    });

    // картинка Деда с парашютом (необязательно): если файла нет — обычные снежинки
    const santaImg = new Image();
    let santaReady = false;
    santaImg.onload = function () { santaReady = true; };
    santaImg.src = "ded.png";

    // падающие звёзды: бесконечный цикл появления
    let shootingStars = new Array();
    let starTimer = 300;

    function spawnStar() {
        const startX = Math.random() * width;
        const startY = Math.random() * height * 0.35;
        const power = Math.random() * 3.5 + 3.5;
        shootingStars.push({
            x: startX,
            y: startY,
            vx: -(power * 0.9),
            vy: power * 0.55,
            life: 1,
            trailLen: 90 + Math.random() * 80
        });
    }

    function drawSnowAndStars() {
        snowCtx.clearRect(0, 0, width, height);

        if (santaReady) {
            // «снегопад» из Дедов с парашютом + снежинки позади
            for (let i = 0; i < SANTA_COUNT; i++) {
                const f = flakes.at(i);
                f.sway += f.swaySpeed;
                f.x += f.speedX + Math.sin(f.sway) * 0.6;
                f.y += f.speedY * 0.8; // падает медленнее — как на парашюте
                if (f.y > height + 90) { f.y = -100; f.x = Math.random() * width; }
                if (f.x > width + 100) f.x = -100;
                if (f.x < -100) f.x = width + 100;

                const size = f.r * 16 + 36;
                snowCtx.save();
                snowCtx.globalAlpha = Math.min(1, f.r / 4.8);
                snowCtx.translate(f.x, f.y);
                snowCtx.rotate(Math.sin(f.sway) * 0.3);
                snowCtx.drawImage(santaImg, -size / 2, -size / 2, size, size);
                snowCtx.restore();
            }
        }

        // снег
        snowCtx.fillStyle = "rgba(255, 255, 255, 0.9)";
        snowCtx.beginPath();
        for (let i = (santaReady ? SANTA_COUNT : 0); i < flakes.length; i++) {
            const f = flakes.at(i);
            snowCtx.moveTo(f.x, f.y);
            snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            f.sway += f.swaySpeed;
            f.x += f.speedX + Math.sin(f.sway) * 0.35;
            f.y += f.speedY;
            if (f.y > height + 5) { f.y = -5; f.x = Math.random() * width; }
            if (f.x > width + 5) f.x = -5;
            if (f.x < -5) f.x = width + 5;
        }
        snowCtx.fill();

        // падающие звёзды (частые — звёздный дождь)
        starTimer -= 16;
        if (starTimer <= 0) {
            spawnStar();
            starTimer = 180 + Math.random() * 420;
        }

        shootingStars = shootingStars.filter(function (s) {
            s.x += s.vx;
            s.y += s.vy;
            s.life -= 0.006;
            if (s.life <= 0 || s.x < -160 || s.y > height + 60) return false;

            const speedLen = Math.max(1, Math.hypot(s.vx, s.vy));
            const tailX = s.x - (s.vx / speedLen) * s.trailLen;
            const tailY = s.y - (s.vy / speedLen) * s.trailLen;
            const grad = snowCtx.createLinearGradient(s.x, s.y, tailX, tailY);
            grad.addColorStop(0, "rgba(255, 251, 224, " + (0.95 * s.life).toFixed(3) + ")");
            grad.addColorStop(1, "rgba(255, 251, 224, 0)");
            snowCtx.save();
            snowCtx.strokeStyle = grad;
            snowCtx.lineWidth = 2.6;
            snowCtx.lineCap = "round";
            snowCtx.shadowBlur = 12;
            snowCtx.shadowColor = "#fffbe0";
            snowCtx.beginPath();
            snowCtx.moveTo(s.x, s.y);
            snowCtx.lineTo(tailX, tailY);
            snowCtx.stroke();
            snowCtx.restore();
            return true;
        });

        requestAnimationFrame(drawSnowAndStars);
    }
    drawSnowAndStars();

        // 4. МОЩНЫЕ САЛЮТЫ НА CANVAS
    const fwCanvas = document.getElementById("fireworks-canvas");
    const fwCtx = fwCanvas.getContext("2d");
    fwCanvas.width = width;
    fwCanvas.height = height;

    window.addEventListener("resize", function () {
        width = snowCanvas.width = fwCanvas.width = window.innerWidth;
        height = snowCanvas.height = fwCanvas.height = window.innerHeight;
    });

    let rockets = new Array();
    let particles = new Array();
    const fwColors = new Array("#ffd700", "#ff1744", "#00e676", "#00e5ff", "#ff9100", "#e040fb", "#ffffff");

    class Rocket {
        constructor(targetX, targetY) {
            this.x = targetX || Math.random() * (width * 0.8) + width * 0.1;
            this.y = height;
            this.targetY = targetY || Math.random() * (height * 0.45) + height * 0.08;
            this.speed = Math.random() * 4 + 9;
            this.color = fwColors.at(Math.floor(Math.random() * fwColors.length));
            this.trail = new Array();
        }

        update() {
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > 6) this.trail.shift();

            this.y -= this.speed;
            if (this.y <= this.targetY) {
                this.explode();
                return false;
            }
            return true;
        }

        draw() {
            fwCtx.beginPath();
            for (let i = 0; i < this.trail.length; i++) {
                const pt = this.trail.at(i);
                fwCtx.lineTo(pt.x, pt.y);
            }
            fwCtx.strokeStyle = this.color;
            fwCtx.lineWidth = 3;
            fwCtx.stroke();
        }

        explode() {
            const count = 110;
            const secondaryColor = fwColors.at(Math.floor(Math.random() * fwColors.length));
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.15);
                const velocity = Math.random() * 8.5 + 2.2;
                particles.push({
                    x: this.x,
                    y: this.y,
                    vx: Math.cos(angle) * velocity,
                    vy: Math.sin(angle) * velocity,
                    alpha: 1,
                    decay: Math.random() * 0.014 + 0.009,
                    size: Math.random() * 4 + 2,
                    color: i % 2 === 0 ? this.color : secondaryColor
                });
            }
        }
    }

    function animateFireworks() {
        fwCtx.clearRect(0, 0, width, height);

        rockets = rockets.filter(function (r) {
            r.draw();
            return r.update();
        });

        particles = particles.filter(function (p) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.08;
            p.vx *= 0.98;
            p.vy *= 0.98;
            p.alpha -= p.decay;

            if (p.alpha <= 0) return false;

            fwCtx.save();
            fwCtx.globalAlpha = p.alpha;
            fwCtx.beginPath();
            fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            fwCtx.fillStyle = p.color;
            fwCtx.shadowBlur = 14;
            fwCtx.shadowColor = p.color;
            fwCtx.fill();
            fwCtx.restore();
            return true;
        });

        requestAnimationFrame(animateFireworks);
    }
    animateFireworks();

    function launchBigFireworks(volleyCount) {
        const count = volleyCount || 6;
        for (let i = 0; i < count; i++) {
            setTimeout(function () {
                rockets.push(new Rocket());
            }, i * 240);
        }
    }

    setInterval(function () {
        launchBigFireworks(2);
    }, 6500);

    // =====================================================================
    // 5. НОВОГОДНЯЯ ПЕСНЯ «НОВОГОДНИЕ ИГРУШКИ, СВЕЧИ И ХЛОПУШКИ»
    //    Полная версия: куплет + припев + бас + ударные, зациклено.
    //    Если рядом с сайтом лежит файл song.mp3 (настоящая песня),
    //    кнопка заиграет его целиком. Если файла нет — встроенный оркестр.
    // =====================================================================
    let audioCtx = null;
    let isPlayingMusic = false;
    let schedulerId = null;
    let synthMode = false;

    // Попытка подхватить настоящий файл песни
    const songAudio = new Audio("song.mp3");
    songAudio.loop = true;

    // --- Встроенная аранжировка ---
    const BPM = 128;
    const NOTE16 = 60 / BPM / 4; // длительность 1/16 в секундах

    // MIDI-нота -> частота
    function freq(midi) {
        return 440 * Math.pow(2, (midi - 69) / 12);
    }

    // Мелодия по мотиву песни: [MIDI-нота, длительность в 1/16] (0 = пауза)
    // Куплет
    const M = [
        [67,2],[67,1],[69,2],[71,2],[72,2],[72,1],[71,2],[69,2],
        [67,2],[67,1],[69,2],[67,2],[64,4],
        [67,2],[67,1],[69,2],[71,2],[74,2],[74,1],[72,2],[71,2],
        [69,2],[67,1],[69,2],[67,2],[64,4],
        // Припев
        [72,2],[72,2],[72,1],[72,2],[71,1],[69,2],[71,2],
        [72,2],[72,2],[72,1],[74,2],[76,4],
        [71,2],[71,2],[71,1],[71,2],[69,1],[67,2],[69,2],
        [71,2],[71,2],[72,1],[71,1],[69,4],
        [72,2],[76,2],[74,2],[72,2],[71,2],[69,2],[67,2],[64,2],
        [67,2],[69,1],[71,1],[69,2],[67,2],[64,4]
    ];

    // Бас: корни аккордов Am F C G (каждый такт по 16 шагов 1/16)
    const bassPattern = [
        45,0,45,0, 45,0,45,0, 45,0,45,0, 45,0,45,0,   // Am
        41,0,41,0, 41,0,41,0, 41,0,41,0, 41,0,41,0,   // F
        48,0,48,0, 48,0,48,0, 48,0,48,0, 48,0,48,0,   // C
        43,0,43,0, 43,0,43,0, 43,0,43,0, 43,0,43,0    // G
    ];

    // Состояния дорожек
    let melIdx = 0, melTime = 0;
    let bassIdx = 0, bassTime = 0;
    let beatIdx = 0, beatTime = 0;

    function playNote(frequency, when, duration, type, volume) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(frequency, when);

        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.linearRampToValueAtTime(volume, when + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, when + duration);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(when);
        osc.stop(when + duration + 0.05);
    }

    function makeNoiseBuffer() {
        const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.5, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    let noiseBuffer = null;

    function playNoise(when, duration, volume, filterFreq) {
        if (!noiseBuffer) noiseBuffer = makeNoiseBuffer();
        const src = audioCtx.createBufferSource();
        src.buffer = noiseBuffer;
        const flt = audioCtx.createBiquadFilter();
        flt.type = "highpass";
        flt.frequency.value = filterFreq;
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(volume, when);
        gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
        src.connect(flt);
        flt.connect(gain);
        gain.connect(audioCtx.destination);
        src.start(when);
        src.stop(when + duration + 0.02);
    }

    function playKick(when) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, when);
        osc.frequency.exponentialRampToValueAtTime(45, when + 0.12);
        gain.gain.setValueAtTime(0.28, when);
        gain.gain.exponentialRampToValueAtTime(0.001, when + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(when);
        osc.stop(when + 0.2);
    }

    function scheduler() {
        if (!isPlayingMusic) return;
        const now = audioCtx.currentTime;

        // Мелодия
        while (melTime < now + 0.25) {
            const step = M.at(melIdx);
            if (step[0] !== 0) {
                playNote(freq(step[0]), melTime, step[1] * NOTE16 * 0.9, "square", 0.09);
            }
            melTime += step[1] * NOTE16;
            melIdx = (melIdx + 1) % M.length;
        }

        // Бас
        while (bassTime < now + 0.25) {
            const note = bassPattern.at(bassIdx);
            if (note !== 0) {
                playNote(freq(note), bassTime, NOTE16 * 2 * 0.85, "sine", 0.12);
            }
            bassTime += NOTE16 * 2;
            bassIdx = (bassIdx + 1) % bassPattern.length;
        }

        // Ударные
        while (beatTime < now + 0.25) {
            if (beatIdx % 4 === 0) playKick(beatTime);
            if (beatIdx % 8 === 4) playNoise(beatTime, 0.12, 0.14, 1500);
            if (beatIdx % 2 === 1) playNoise(beatTime, 0.05, 0.05, 6000);
            beatTime += NOTE16;
            beatIdx = (beatIdx + 1) % 32;
        }

        schedulerId = setTimeout(scheduler, 60);
    }

    function startSynth() {
        melIdx = 0; melTime = 0;
        bassIdx = 0; bassTime = 0;
        beatIdx = 0; beatTime = 0;
        noiseBuffer = null;
        scheduler();
    }

    function stopAllMusic() {
        clearTimeout(schedulerId);
        schedulerId = null;
        songAudio.pause();
        songAudio.currentTime = 0;
    }

    const musicBtn = document.getElementById("musicBtn");
    musicBtn.addEventListener("click", function () {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioContextClass();
        }

        isPlayingMusic = !isPlayingMusic;

        if (isPlayingMusic) {
            if (audioCtx.state === "suspended") audioCtx.resume();
            musicBtn.classList.add("playing");
            // Сначала пробуем настоящий mp3; если файла нет — встроенный оркестр
            songAudio.play().then(function () {
                synthMode = false;
                musicBtn.innerText = "🔇 Выключить музыку";
            }).catch(function () {
                synthMode = true;
                musicBtn.innerText = "🎵 Выключить музыку (оркестр)";
                startSynth();
            });
        } else {
            musicBtn.classList.remove("playing");
            stopAllMusic();
            musicBtn.innerText = "🎵 Включить музыку";
        }
    });

    // 6. КНОПКИ ТЕМ И САЛЮТА
    document.getElementById("themeNightBtn").addEventListener("click", function () {
        document.body.className = "";
    });
    document.getElementById("themeGoldBtn").addEventListener("click", function () {
        document.body.className = "theme-gold";
    });
    document.getElementById("themeAuroraBtn").addEventListener("click", function () {
        document.body.className = "theme-aurora";
    });
    document.getElementById("fireworkBtn").addEventListener("click", function () {
        launchBigFireworks(7);
    });

    // 7. ИНТЕРАКТИВ: ЁЛКА
    let isTreeLit = false;
    const magicTree = document.getElementById("magicTree");
    const treeBtn = document.getElementById("treeBtn");

    function toggleTree() {
        isTreeLit = !isTreeLit;
        if (isTreeLit) {
            magicTree.classList.add("lit");
            treeBtn.innerText = "Выключить гирлянду";
            launchBigFireworks(5);
        } else {
            magicTree.classList.remove("lit");
            treeBtn.innerText = "Зажечь гирлянду ✨";
        }
    }
    magicTree.addEventListener("click", toggleTree);
    treeBtn.addEventListener("click", toggleTree);

    // 8. ИНТЕРАКТИВ: СНЕГОВИКИ
    const hats = new Array("🎩", "🎅", "👑", "🎀", "🎓");
    const snowmanQuotes = new Array(
        "Снеговик желает моря улыбок в 2027 году!",
        "Пусть удача липнет к тебе, как снежки!",
        "Тепла в душе даже в самые морозные дни!"
    );
    const hatIndexes = new Array(0, 1, 2);

    document.querySelectorAll(".snowman-item").forEach(function (el) {
        el.addEventListener("click", function () {
            const idx = Number(el.getAttribute("data-idx"));
            const nextHat = (hatIndexes.at(idx) + 1) % hats.length;
            hatIndexes.splice(idx, 1, nextHat);
            document.getElementById("hat-" + idx).innerText = hats.at(nextHat);
            document.getElementById("snowmanMsg").innerText = snowmanQuotes.at(idx);
            el.classList.add("jump");
            setTimeout(function () {
                el.classList.remove("jump");
            }, 300);
        });
    });

    // 9. ИНТЕРАКТИВ: ПОДАРКИ
    const giftRewards = new Array(
        { icon: "✈️", text: "В 2027 году тебя ждут яркие путешествия!" },
        { icon: "💎", text: "Успех, процветание и исполнение мечты!" },
        { icon: "❤️", text: "Крепкое здоровье, любовь и верные друзья!" }
    );

    document.querySelectorAll(".gift").forEach(function (el) {
        el.addEventListener("click", function () {
            const idx = Number(el.getAttribute("data-idx"));
            const reward = giftRewards.at(idx);
            el.innerText = reward.icon;
            document.getElementById("giftMsg").innerText = reward.text;
            launchBigFireworks(5);
        });
    });

    // 10. ИНТЕРАКТИВ: ОТРЫВНОЙ КАЛЕНДАРЬ
    const calPages = new Array(
        { date: "31 Декабря", task: "Нарезать оливье и загадать желание 🥂" },
        { date: "1 Января 2027", task: "Отдыхать, смотреть фильмы и есть мандарины 🍊" },
        { date: "2 Января 2027", task: "Покататься на коньках или слепить снеговика ⛸️" },
        { date: "7 Января 2027", task: "Встретить светлое Рождество в кругу близких ✨" },
        { date: "Весь 2027 год", task: "Быть счастливым каждый день! 🌟" }
    );
    let calIdx = 0;

    document.getElementById("calendarLeaf").addEventListener("click", function () {
        calIdx = (calIdx + 1) % calPages.length;
        const page = calPages.at(calIdx);
        document.getElementById("calDate").innerText = page.date;
        document.getElementById("calTask").innerText = page.task;
    });

// =====================================================================
    // 11. РУКИ ГРИНЧА ЛОВЯТ КУРСОР: спрятаны за краями, выезжают к
    //     курсору, доворачиваются в его сторону и делают «хватку»
    // =====================================================================
    const cursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    document.addEventListener("mousemove", function (e) {
        cursor.x = e.clientX;
        cursor.y = e.clientY;
    });
    document.addEventListener("touchmove", function (e) {
        cursor.x = e.touches[0].clientX;
        cursor.y = e.touches[0].clientY;
    }, { passive: true });

    const grinchHands = [
        { el: document.querySelector(".grinch-left"),  side: "left",  bottom: 0.40, out: 0, rot: 0, grab: 0 },
        { el: document.querySelector(".grinch-right"), side: "right", bottom: 0.55, out: 0, rot: 0, grab: 0 }
    ];

    function handChaseLoop() {
        grinchHands.forEach(function (h) {
            if (!h.el) return;
            const isLeft = h.side === "left";

            // точка «плеча» — где рука выходит из-за края экрана
            const shoulderX = isLeft ? 30 : window.innerWidth - 30;
            const shoulderY = window.innerHeight - h.bottom * window.innerHeight - h.el.offsetHeight / 2;

            const dx = cursor.x - shoulderX;
            const dy = cursor.y - shoulderY;
            const dist = Math.hypot(dx, dy);

            // чем ближе курсор, тем сильнее рука вылезает
            const wantOut = Math.max(0, Math.min(1, 1 - dist / 750));
            h.out += (wantOut - h.out) * 0.07;

            // доворот в сторону курсора (без выкручивания)
            const dirX = isLeft ? Math.max(60, dx) : Math.max(60, -dx);
            const wantRot = Math.max(-0.8, Math.min(0.8, Math.atan2(dy, dirX)));
            h.rot += (wantRot - h.rot) * 0.08;

            // хватка: курсор совсем рядом — рука сжимается
            const wantGrab = dist < 140 ? 1 : 0;
            h.grab += (wantGrab - h.grab) * 0.25;

           const slide = -105 + h.out * 145; // рука доезжает почти до центра экрана
            const deg = h.rot * 180 / Math.PI + Math.sin(performance.now() / 300) * 6 * h.out;
            const scale = 1 + h.grab * 0.12;

            h.el.style.transform =
                "translateX(" + (isLeft ? slide : -slide) + "%)" +
                " rotate(" + (isLeft ? deg : -deg) + "deg)" +
                " scale(" + scale + ")";
        });
        requestAnimationFrame(handChaseLoop);
    }
    handChaseLoop();

    // =====================================================================
    // 12. ГОЛОВОЛОМКА «ПЯТНАШКИ»: собери ёлочки по порядку
    // =====================================================================
    const puzzleEmojis = new Array("\u{1F384}", "\u2744\uFE0F", "\u26C4", "\u{1F381}", "\u{1F514}", "\u2B50", "\u{1F56F}\uFE0F", "\u{1F389}");
    const puzzleBoard = document.getElementById("puzzleBoard");
    const puzzleMsg = document.getElementById("puzzleMsg");

    const tileEls = puzzleEmojis.map(function (emoji, i) {
        const tile = document.createElement("div");
        tile.className = "puzzle-tile";
        tile.innerHTML = '<span class="tile-emoji">' + emoji + '</span><span class="tile-num">' + (i + 1) + '</span>';
        tile.addEventListener("click", function () { tryPuzzleMove(i); });
        return tile;
    });
    const puzzleEmptyEl = document.createElement("div");
    puzzleEmptyEl.className = "puzzle-empty";

    let puzzlePositions = new Array(); // puzzlePositions[клетка] = номер плитки, 8 = пусто

    function puzzleRender() {
        puzzleBoard.innerHTML = "";
        puzzlePositions.forEach(function (value, cell) {
            const el = (value === 8) ? puzzleEmptyEl : tileEls.at(value);
            el.style.order = cell;
            puzzleBoard.appendChild(el);
        });
    }

    function puzzleSolved() {
        return puzzlePositions.every(function (v, i) { return v === i; });
    }

    function emptyNeighbors() {
        const empty = puzzlePositions.indexOf(8);
        const res = new Array();
        const row = Math.floor(empty / 3), col = empty % 3;
        if (row > 0) res.push(empty - 3);
        if (row < 2) res.push(empty + 3);
        if (col > 0) res.push(empty - 1);
        if (col < 2) res.push(empty + 1);
        return res;
    }

    function tryPuzzleMove(value) {
        if (puzzleSolved()) return;
        const cell = puzzlePositions.indexOf(value);
        const empty = puzzlePositions.indexOf(8);
        const diff = Math.abs(cell - empty);
        const adjacent = (diff === 1 && Math.floor(cell / 3) === Math.floor(empty / 3)) || diff === 3;
        if (!adjacent) {
            puzzleMsg.innerText = "Эта плитка не по соседству с пустой клеткой :)";
            return;
        }
        puzzlePositions[empty] = value;
        puzzlePositions[cell] = 8;
        puzzleRender();
        if (puzzleSolved()) {
            puzzleMsg.innerText = "\u{1F389} Ура! Головоломка собрана — салют в честь победы!";
            launchBigFireworks(6);
        } else {
            puzzleMsg.innerText = "Ход сделан! Уже почти получилось!";
        }
    }

    function shufflePuzzle() {
        puzzlePositions = new Array(0, 1, 2, 3, 4, 5, 6, 7, 8);
        let lastCell = -1;
        for (let i = 0; i < 150; i++) {
            const empty = puzzlePositions.indexOf(8);
            const options = emptyNeighbors().filter(function (c) { return c !== lastCell; });
            const pick = options.at(Math.floor(Math.random() * options.length));
            lastCell = empty;
            const tmp = puzzlePositions[empty];
            puzzlePositions[empty] = puzzlePositions[pick];
            puzzlePositions[pick] = tmp;
        }
        if (puzzleSolved()) { shufflePuzzle(); return; }
        puzzleRender();
        puzzleMsg.innerText = "Собери плитки по порядку! \u{1F384}";
    }

    document.getElementById("puzzleShuffle").addEventListener("click", shufflePuzzle);
    shufflePuzzle();
});
