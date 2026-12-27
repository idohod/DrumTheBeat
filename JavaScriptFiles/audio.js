const HHElement = document.getElementById("HHAudio");
const SnareElement = document.getElementById("SnareAudio");
const BassElement = document.getElementById("BassAudio");
const Tom1Element = document.getElementById("Tom1Audio");
const Tom2Element = document.getElementById("Tom2Audio");
const FloorElement = document.getElementById("FloorAudio");
const CrashElement = document.getElementById("CrashAudio");

var errorMessage = document.getElementById("errorMassage");
var theMarker = document.getElementById("marker");

var stillPlaying;
var toPauseAll;

var beatInterval;
var fillInterval;

const volumes = {
    hhVolume: 0.1,
    snareVolume: 0.5,
    bassVolume: 1.0,
    FloorVolume: 0.7,
    tom1Volume: 0.7,
    tom2Volume: 0.7,
    crashVolume: 1.0
};

function getBMP() {

    const input = document.getElementById("BPM");
    var value = Number(input.value);

    if (value > 0) {
        errorMessage.innerHTML = ""
        return 60000 / value;
    }
    else {
        errorMessage.innerHTML = "Enter a BPM above 0."
        return 0;
    }
}

// Plays the beat BEAT_BARS times in a row, then the fill once
function playBeatPattern(beatPattern, interval, level, fillPattern) {
    let i = 0;
    stillPlaying = true;
    HHElement.volume = volumes.hhVolume;
    SnareElement.volume = volumes.snareVolume;
    BassElement.volume = volumes.bassVolume;
    const playNextBeat = () => {

        if (i < SIZE * BEAT_BARS) {
            // i counts the steps of all the bars, so split it into a bar and a step in that bar
            const bar = Math.floor(i / SIZE) + 1;
            const step = i % SIZE;
            marker(step, "HHcontainer" + bar);
            HHaudio(step, level);
            BassAndSnareAudio(step, beatPattern);
        }
        if (i == SIZE * BEAT_BARS) {
            // The last beat bar is over: stop its timer, then start the fill on this same step.
            clearInterval(beatInterval);
            playFillPattern(interval, fillPattern, beatPattern, level);
        }
        CrashElement.pause();
        CrashElement.currentTime = 0;
        i++;

    };
    beatInterval = setInterval(playNextBeat, interval);
}

function HHaudio(i, level) {
    HHElement.currentTime = 0;

    if (level != "Expert") {
        if (i % 2 === 0)
            HHElement.play();
        else
            HHElement.pause();
    }
    else
        HHElement.play();
}

function BassAndSnareAudio(i, beatPattern) {

    switch (beatPattern[i]) {
        case 1:
            BassElement.currentTime = 0;
            BassElement.play();
            break;
        case 2:
            SnareElement.currentTime = 0;
            SnareElement.play();
            break;
    }
}

function ClearPattern(fillPattern) {

    fillPattern.forEach(element => {
        element = 0;
    });
}

// Plays the fill once. The beat goes on until the first fill note
function playFillPattern(interval, fillPattern, beatPattern, level) {
    let i = 0;
    const fillStart = findFillStart(fillPattern);

    FloorElement.volume = volumes.FloorVolume;
    SnareElement.volume = volumes.snareVolume;
    Tom1Element.volume = volumes.tom1Volume;
    Tom2Element.volume = volumes.tom2Volume;
    CrashElement.volume = volumes.crashVolume;

    const playNextFill = () => {
        marker(i, "Tom1container");

        if (i == SIZE) {
            CrashElement.currentTime = 0;
            CrashElement.play();
            clearInterval(fillInterval);

            stillPlaying = false;
        }
        if (i < fillStart) {
            HHaudio(i, level);
            BassAndSnareAudio(i, beatPattern);
        }
        playTheFill(fillPattern, i);
        i++;

    };

    // setInterval waits one interval before its first call, so play the first
    // fill step now to keep it exactly one step after the last beat step.
    playNextFill();
    fillInterval = setInterval(playNextFill, interval);
}

function playTheFill(fillPattern, i) {
    // 1 = tom1
    // 2 = tom2
    // 3 = snare
    // 4 = floor
    switch (fillPattern[i]) {
        case 1:
            Tom1Element.currentTime = 0;
            Tom1Element.play();
            break;
        case 2:
            Tom2Element.currentTime = 0;
            Tom2Element.play();
            break;
        case 3:
            SnareElement.currentTime = 0;
            SnareElement.play();
            break;
        case 4:
            FloorElement.currentTime = 0;
            FloorElement.play();
            break;
    }
}

// Highlights step i (0 to SIZE - 1) of the bar that holds the notes with this id.
// i == SIZE is the closing crash: the marker stays on the last column, inside the row.
function marker(i, notesId) {

    const notes = document.getElementById(notesId);
    // The + 0.5 points at the middle of the column, where the note is drawn.
    const column = Math.min(i, SIZE - 1) + 0.5;

    // Move the marker into the sheet being played, so its height matches that sheet.
    notes.parentElement.appendChild(theMarker);
    // The notes fill the sheet except 1px on each side (see .HHcontainer in the CSS),
    // so this stays on the column at any width.
    theMarker.style.left = `calc(1px + (100% - 2px) * ${column / SIZE})`;
    theMarker.style.visibility = "visible";
}
