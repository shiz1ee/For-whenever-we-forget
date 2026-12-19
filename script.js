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
        text: "Somehow I have more pictures of our food than pictures of us together!!!"
    },

    magazine: {
        title: "How we see each other.",
        images: [
            "how-i-see-you.jpg",
            "how-you-see-me.jpg"
        ],
        text: "Two bery different prespectives from two oddly similar people."
    },

    cassette: {
        title: "97% compatible",
        images: ["spotify.jpeg"],
        text: "I'm still trying to figure out what went wrong with the remaining 3%."
    },

    cat: {
        title: "One shared braincell.",
        images: [],
        text: "The number of times we've independently have soo many similarities needs to be studied. "
    },

    envelope: {
        title: "Deer best fries",
        images: [],
        text: "hmmmm imma think abt what to write a bit later. "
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
    keyboardLight = false;

    desk.classList.add("finished");

    progress.textContent = "To be continued...";

    setTimeout(() => {
        subtitle.classList.add("fade-out");
    }, 1000);

    setTimeout(() => {
        subtitle.textContent =
            "We still have a lot of stupid things left to do together.";

        subtitle.classList.remove("fade-out");
    }, 1800);
}