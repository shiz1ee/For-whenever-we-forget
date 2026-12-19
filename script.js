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