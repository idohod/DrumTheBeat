// Favourites: save the pattern on the sheet, list the saved ones, play one again, delete one.
// They are kept in this browser with localStorage, not in a database, so they survive
// a refresh but do not follow the drummer to another browser or device.
// Each favourite is { id, name, level, bpm, beat, fill }.
const FAVOURITES_KEY = "drumTheBeat.favourites";

// The level values used in main.js, with the names shown in the list
const levelNames = {
    beginner: "Beginner",
    advance: "Advanced",
    Expert: "Expert"
};

const favouriteName = document.getElementById("favouriteName");
const favouriteMessage = document.getElementById("favouriteMessage");
const favouritesList = document.getElementById("favouritesList");

// A pattern is SIZE whole numbers from 0 to maxValue (beats use 0-2, fills use 0-4)
function isPattern(arr, maxValue) {
    return Array.isArray(arr) && arr.length == SIZE &&
        arr.every(value => Number.isInteger(value) && value >= 0 && value <= maxValue);
}

// Check that a stored item has everything needed to play it
function isFavourite(item) {
    return item != null && typeof item.id == "string" && typeof item.name == "string" &&
        Object.keys(levelNames).includes(item.level) &&
        Number.isFinite(item.bpm) && item.bpm > 0 &&
        isPattern(item.beat, 2) && isPattern(item.fill, 4);
}

// Storage can be blocked or hold damaged data, so skip anything that can't be played
function readFavourites() {
    try {
        const saved = JSON.parse(localStorage.getItem(FAVOURITES_KEY));
        return Array.isArray(saved) ? saved.filter(isFavourite) : [];
    } catch (error) {
        return [];
    }
}

// Returns false when the browser refuses, for example when storage is full or blocked
function writeFavourites(favourites) {
    try {
        localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites));
        return true;
    } catch (error) {
        favouriteMessage.textContent = "This browser could not store the change.";
        return false;
    }
}

// Add the pattern on the sheet to the saved list
function saveFavourite() {
    if (currentPattern == null) {
        favouriteMessage.textContent = "Choose a level to generate a pattern first.";
        return;
    }

    // Save the speed shown in the BPM box, or the speed last played if the box is empty
    const shownBPM = Number(document.getElementById("BPM").value);
    const bpm = shownBPM > 0 ? shownBPM : currentPattern.bpm;
    const name = favouriteName.value.trim() || `${levelNames[currentPattern.level]} beat`;

    const favourites = readFavourites();
    favourites.push({
        id: `${Date.now()}-${Math.random()}`,
        name: name,
        level: currentPattern.level,
        bpm: bpm,
        beat: currentPattern.beat,
        fill: currentPattern.fill
    });

    if (writeFavourites(favourites)) {
        favouriteName.value = "";
        favouriteMessage.textContent = `Saved "${name}".`;
        showFavourites();
    }
}

// Put a saved pattern back on the sheet and play it at its saved speed
function playFavourite(favourite) {
    stopPlaying();

    // Fill every level's pattern so that Play Again repeats the favourite
    level = favourite.level;
    easyBeat = favourite.beat.slice();
    randomBeat = favourite.beat.slice();
    easyFill = favourite.fill.slice();
    advanceFill = favourite.fill.slice();
    expertFill = favourite.fill.slice();

    setBPM(favourite.bpm);
    favouriteMessage.textContent = `Playing "${favourite.name}".`;
    // true means use the patterns set above instead of generating new ones
    setDifficulty(level, true);
}

// Read the list again first, so changes made in another tab are not lost
function deleteFavourite(favourite) {
    const remaining = readFavourites().filter(item => item.id != favourite.id);

    if (writeFavourites(remaining)) {
        favouriteMessage.textContent = `Deleted "${favourite.name}".`;
        showFavourites();
    }
}

// Make a Play or Delete button; the label includes the name for screen readers
function favouriteButton(text, favourite, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "favouriteButton";
    button.textContent = text;
    button.setAttribute("aria-label", `${text} ${favourite.name}`);
    button.addEventListener("click", () => action(favourite));
    return button;
}

// Rebuild the list from storage. Names use textContent so typed HTML is shown as plain text
function showFavourites() {
    const favourites = readFavourites();
    favouritesList.innerHTML = "";

    favourites.forEach(favourite => {
        const row = document.createElement("li");

        const name = document.createElement("span");
        name.className = "favouriteTitle";
        name.textContent = favourite.name;

        const details = document.createElement("span");
        details.className = "favouriteDetails";
        details.textContent = `${levelNames[favourite.level]}, ${favourite.bpm} BPM`;

        const deleteButton = favouriteButton("Delete", favourite, deleteFavourite);
        deleteButton.classList.add("deleteButton");

        row.append(name, details,
            favouriteButton("Play", favourite, playFavourite), deleteButton);
        favouritesList.appendChild(row);
    });

    document.getElementById("noFavourites").hidden = favourites.length > 0;
}

document.getElementById("favouriteForm").addEventListener("submit", function (event) {
    event.preventDefault(); // stop the form from reloading the page
    saveFavourite();
});

// Keep the list right when favourites change in another tab
window.addEventListener("storage", showFavourites);

showFavourites();
