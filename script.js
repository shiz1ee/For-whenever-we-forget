const items = document.querySelectorAll(".item");
const count = document.querySelectorAll("#count");
const secret = document.querySelectorAll("#secret");

const discovered = new Set();

function discover(item) {
    const id = item.dataset.id;

    if (discovered.has(id)) return;

    discovered.add(id);
    count.textContent = discovered.size;

    if (discovered.size === items.length) {
        secret.hidden = false;
    }
}

items.forEach(item => {
    item.addEventListener("click", () => discover(item));
});

const drawer = document.querySelector("#drawer");
const drawerTitle = document.querySelector("#drawer-title");
const drawerContent = document.querySelector("#drawer-content");
const closeDrawer = document.querySelector("#close-drawer");

const memories = {
    photo: {
        titles: "Our priorities.",
        images: ["memory.jpg", "story.jpg"],
        text: "Somehow I have more pictures of our food than pictures of us together!!!"
    },

    magazine: {
        title: "How we see each other.",
        images: [
            "How-i-see-you.jpg",
            "How-you-see-me.jpg"
        ],
        text: "Two bery different prespectives from two oddly similar people."
    },

    cassatte: {
        title: "97% compatible",
        images: ["spotify.jpg"],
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
        title: "To be continued.",
        images: [],
        text: "We still have a lot of stupid things left to do together."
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

    drawer.showModal();
    drawer.scrollTop = 0;
}

items.forEach(item => {
    item.addEventListener("click", () => {
        openMemory(item.dataset.id);
    });
});

secret.addEventListener("click", () => {
    openMemory("secret");
});

closeDrawer.addEventListener("click", () => {
    drawer.closest();
});

document.addEventListener("keydown", event => {
    if (drawer.open) return;

    const directions = {
        ArrowRight: 1,
        ArrowDown: 1,
        ArrowLeft: -1,
        Arrowup: -1
    };

    const direction = directions[event.key];

    if (!direction) return;

    event.preventDefault();

    const objects = [...items];

    if (!secret.hidden) {
        objects.push(secret);
    }

    const current = objects.indexOf(document.activeElement);

    const next = current === -1
        ? 0
        : (current + direction + objects.length) % objects.length;
    
    objects[next].focus();
});