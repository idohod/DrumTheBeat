const SIZE = 16;
const BEAT_BARS = 3; // the same beat is shown and played this many times before the fill
const MIN_EMPTY = 4; // a gap in the fill at least this many columns long is filled with the beat
var flag;
var level;
var currentPattern; // the pattern on the sheet, with its level and speed

function generate(id, name, text) {
    const container = document.getElementById(id);
    container.innerHTML = '';

    for (let i = 0; i < SIZE; i++) {
        const div = document.createElement('div');
        div.className = name;
        div.textContent = text;
        container.appendChild(div);
    }
    return container.children;
}
function hideAll(arr) {
    Array.from(arr).forEach(element => {
        element.style.visibility = "hidden";
    });
}
document.getElementById("playAgain").addEventListener('click', function () {
    toPauseAll = false;

    if (randomBeat == null || easyBeat == null) {
        errorMessage.innerHTML = "must enter BPM and chose level first!";
        return;
    }
    else
        errorMessage.innerHTML = ''
    if (!stillPlaying)
        setDifficulty(level, true);
});

// Generate and play a new pattern. The level is saved only when the pattern really starts,
// so a click that is ignored does not change what Play Again plays
function playNewPattern(newLevel) {
    toPauseAll = false;

    if (stillPlaying || getBMP() == 0)
        return;

    level = newLevel;
    setDifficulty(level, false);
}

document.getElementById("beginner").addEventListener('click', function () {
    playNewPattern("beginner");
});

document.getElementById("advance").addEventListener('click', function () {
    playNewPattern("advance");
});

document.getElementById("expert").addEventListener('click', function () {
    playNewPattern("Expert");
});

document.getElementById("clear").addEventListener('click', function () {

    for (let bar = 1; bar <= BEAT_BARS; bar++)
        genBeat(bar).forEach(hideAll);
    genBeat("Fill").forEach(hideAll);

    var temp = genAdvanceOrExpert();
    for (i = 0; i < temp.length; i++)
        hideAll(temp[i]);

    toPauseAll = true;
    currentPattern = null; // the sheet is empty, so there is nothing to save
    stopPlaying();

    theMarker.style.transform = `translateX(0px) translateY(0px)`;
    theMarker.style.visibility = "hidden";

    const input = document.getElementById("BPM");
    input.value = 0;
});
// Stop the beat and fill timers. Used by Clear and when a favourite is played
function stopPlaying() {
    stillPlaying = false;
    clearInterval(beatInterval);
    clearInterval(fillInterval);
}
//"MAIN"
function setDifficulty(level, flag) {

    var BPM = getBMP();
    if (BPM == 0)
        return;

    if (level == "beginner")
        var allFill = genBeginner();
    else
        var allFill = genAdvanceOrExpert();

    var theFill = setFill(allFill[0], allFill[1], allFill[2], allFill[3], level, flag);

    BeatVisibility(level, flag, theFill);

    // Remember what is on the sheet so it can be saved as a favourite.
    // slice() copies the arrays, so later changes to them don't change this pattern
    currentPattern = {
        level: level,
        bpm: Number(document.getElementById("BPM").value),
        beat: (level == "beginner" ? easyBeat : randomBeat).slice(),
        fill: theFill.slice()
    };
}