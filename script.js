const items = document.querySelectorAll(".item");
const count = document.querySelector("#count");
const secret = document.querySelector("#secret");

const discovered = new Set();
const swatches = document.querySelectorAll(".palette button");
const progress = document.querySelector("#progress");

const messages = [
    "go on, snoop around.",
    "bell, das one.",
    "getting somewhere.",
    "professional detective.",
    "one more, slay queen.",
    "wait, there's something else."
]

function discover(item) {
    const id = item.dataset.id;

    if (discovered.has(id)) return;

    discovered.add(id);
    tone(notes[id], 1.2, 0.08, 0.2);

    const total = discovered.size;
    const swatch = document.querySelector(
        `[data-memory="${id}"]`
    );

    swatch.disabled = false;
    swatch.classList.add("found");
    swatch.title = memories[id].title;
    swatch.setAttribute("aria-label", memories[id].title);

    count.textContent = total;
    progress.textContent = messages[total];

    if (total === items.length) {
        secret.hidden = false;
    }
}

const drawer = document.querySelector("#drawer");
const drawerTitle = document.querySelector("#drawer-title");
const drawerContent = document.querySelector("#drawer-content");
const closeDrawer = document.querySelector("#close-drawer");

const memories = {
    photo: {
        title: "Our priorities.",
        images: ["memory.jpeg", "story.jpg"],
        text: `The fact that I went through my gallery looking for pictures of us together and found more
        pictures of the food we ate says a lot about our priorities lol.

        Also, when are we going out again?`
    },

    magazine: {
        title: "How we see each other.",
        images: [
            "how-i-see-you.jpg",
            "how-you-see-me.jpg"
        ],
        text: `Two bery different prespectives from two oddly similar people.
        Also, we both picked tulips. Case in point.`
    },

    cassette: {
        title: "97% compatible",
        images: ["spotify.jpeg"],
        text: "I'm still trying to figure out what went wrong with the remaining 3%."
    },

    cat: {
        title: "One shared braincell.",
        images: [],
        text: `At this point, the number of times we've accidentally twinned needs to be scientifically studied.

        Same thoughts, same mistakes, same interests.

        We literally twinned again last night too.
        (I'm sure you know what I'm talking about.)`
    },

    envelope: {
        title: "Deer best fries",
        images: [],
        text: `I don't think I say this often enough, but I'm genuinely glad that we're friends.

        I love how we can go from having an actual serious conversation to saying the most bullshit things imaginable or js you calling me gae.

        Thank you for being there for me, for helping me out and for being someone I can be myself around.

        And don't worry, I've got your back too. Always have, always will (OBVIOUSLY).

        I appreciate you a lot more than I probably show.

        Also, neber stawp being the absolute slay queen that you ARE.

        Okay, that's enough wholesomeness for today. We aren't really suited for it. We're more the type to subtly show it than actually say it out loud.

        Your best friend,
        Sainath.`
    },

    secret: {
    title: "One last thing.",
    images: [],
    text: `Remember when I asked you what your favourite color was?
    (like 5hrs ago lol)

    You said blue. Sometimes pink. Green too.
    And purple, oh and black obv.

    bery helpful, Anushka. Tanks.

    Anyways, I couldn't decide which one to use
    so I just used all five.

    You know how decisive I am :D`
    }
};

function openMemory(id) {
    const memory = memories[id];

    drawerTitle.textContent = memory.title;
    drawerContent.replaceChildren();

    const gallery = document.createElement("div");
    gallery.className = "gallery";

    memory.images.forEach(file => {
        const image = document.createElement("img");

        image.src = "assets/" + file;
        image.alt = memory.title;

        gallery.appendChild(image);
    });

    const caption = document.createElement("p");
    caption.textContent = memory.text;

    drawerContent.append(gallery, caption);

    if (id === "secret") {
        const colors = document.createElement("div");

        colors.className = "final-colors";

        swatches.forEach(swatch => {
            const dot = document.createElement("span");

            dot.style.background = getComputedStyle(swatch).getPropertyValue("--paint");

            colors.appendChild(dot);
        });

        drawerContent.prepend(colors);
    }

    drawer.showModal();
    drawerSound();

    if (id === "cat") {
        catSound();
    }
    drawer.scrollTop = 0;
}

items.forEach(item => {
    item.addEventListener("click", () => {
        openMemory(item.dataset.id);

        drawer.addEventListener("close", () => {
            discover(item);
        }, {once: true });
    });
});

swatches.forEach(swatch => {
    swatch.addEventListener("click", () => {
        openMemory(swatch.dataset.memory);
    });
});

secret.addEventListener("click", () => {
    openMemory("secret");

    drawer.addEventListener("close", finishStory, {
        once: true
    });
});

closeDrawer.addEventListener("click", () => {
    drawer.close();
});

const desk = document.querySelector(".desk");
const flashlight = document.querySelector("#flashlight");
const scribbles = document.querySelectorAll(".scribble");

let lightX = 50;
let lightY = 50;
let illuminated = null;

function moveLight(x, y) {
    lightX = Math.max(0, Math.min(100, x));
    lightY = Math.max(0, Math.min(100, y));

    flashlight.style.setProperty("--x", lightX + "%");
    flashlight.style.setProperty("--y", lightY + "%");

    const bounds = desk.getBoundingClientRect();

    const px = bounds.left + bounds.width * lightX / 100;
    const py = bounds.top + bounds.height * lightY / 100;

    const target = document.elementFromPoint(px, py);

    illuminated?.classList.remove("illuminated");

    illuminated = target?.closest(".item, #secret") ?? null;

    illuminated?.classList.add("illuminated");

    scribbles.forEach(note => {
        const rect = note.getBoundingClientRect();

        const centerX = rect.left + rect.width /2;
        const centerY = rect.top + rect.height /2;

        const distance = Math.hypot(
            px - centerX,
            py - centerY
        );

        note.classList.toggle(
            "visible",
            distance < bounds.width * 0.12
        );
    });
}

function followPointer(event) {
    if (drawer.open || intro.open) return;

    const bounds = desk.getBoundingClientRect();

    const x = (event.clientX - bounds.left) / bounds.width * 100;
    const y = (event.clientY - bounds.top) / bounds.height * 100;

    moveLight(x, y);
}

desk.addEventListener("pointermove", followPointer);
desk.addEventListener("pointerdown", followPointer);

const directions = {
    ArrowUp: [0, -3],
    ArrowDown: [0, 3],
    ArrowLeft: [-2, 0],
    ArrowRight: [2, 0]
};

let keyboardLight = false;

document.addEventListener("keydown", event => {
    if (drawer.open || intro.open) return;

    const direction = directions[event.key];

    if (direction) {
        event.preventDefault();
        keyboardLight = true;

        moveLight(
            lightX + direction[0],
            lightY + direction[1]
        );
    }

    if (event.key === "Enter" && keyboardLight) {
        event.preventDefault();
        illuminated?.click();
    }

    if (event.key === "Tab") {
        keyboardLight = false;
    }
});

desk.addEventListener("pointerdown", () => {
    keyboardLight = false;
});

window.addEventListener("resize", () => {
    moveLight(lightX, lightY);
});

moveLight(lightX, lightY);

const intro = document.querySelector("#intro");
const start = document.querySelector("#start");

intro.showModal();

start.addEventListener("click", () => {
    intro.close();
});

intro.addEventListener("close", () => {
    moveLight(50, 50);
})

const subtitle = document.querySelector("header p");

let finished = false;

function finishStory() {
    if (finished) return;

    finished = true;
    playEnding();
    keyboardLight = false;

    desk.classList.add("finished");

    progress.textContent = "To be continued...";

    setTimeout(() => {
        subtitle.classList.add("fade-out");
    }, 2500);

    setTimeout(() => {
        subtitle.textContent =
            "We still have a lot of stupid things left to do together.";

        subtitle.classList.remove("fade-out");
    }, 3300);
}

const soundButton = document.querySelector("#sound");

let audio;
let muted = false;

function enableAudio() {
    audio ??= new AudioContext();

    if (audio.state === "suspended") {
        audio.resume();
    }
}

document.addEventListener("pointerdown", enableAudio);
document.addEventListener("keydown", enableAudio);

soundButton.addEventListener("click", () => {
    muted = !muted;
    soundButton.textContent = muted ? "sound off" : "sound on";
});

function tone(hz, duration, volume, delay = 0, end = hz) {
    if (!audio || muted) return;

    const wave = audio.createOscillator();
    const gain = audio.createGain();

    const time = audio.currentTime + delay;

    wave.type = "sine";
    wave.frequency.setValueAtTime(hz, time);
    wave.frequency.exponentialRampToValueAtTime(
        end, time + duration
    );

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(
        0.0001, time + duration
    );

    wave.connect(gain);
    gain.connect(audio.destination);

    wave.start(time);
    wave.stop(time + duration);
}

const notes = {
    photo: 523.25,
    magazine: 587.33,
    cassette: 659.25,
    cat: 783.99,
    envelope: 880
};

function playEnding() {
    Object.values(notes).forEach((note, index) => {
        tone(note, 1.8, 0.07, index * 0.32);
    });

    tone(1046.5, 2.5, 0.06, 1.8);
}

function drawerSound() {
    tone(140, 0.25, 0.055, 0, 80);
    tone(95, 0.15, 0.04, 0.18, 55);
}

function catSound() {
    tone(650, 0.15, 0.04, 0, 950);
    tone(950, 0.35, 0.04, 0.14, 520);
}

drawer.addEventListener("close", () => {
    tone(110, 0.18, 0.05, 0, 55);
});