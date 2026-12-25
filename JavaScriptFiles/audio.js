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
        errorMessage.innerHTML = "must enter BPM!"
        return 0;
    }
}

function playBeatPattern(beatPattern, interval, level, fillPattern) {
    let i = 0;
    stillPlaying = true;
    HHElement.volume = volumes.hhVolume;
    SnareElement.volume = volumes.snareVolume;
    BassElement.volume = volumes.bassVolume;
    const playNextBeat = () => {

        if (i < SIZE) {
            marker(i, false);
            HHaudio(i, level);
            BassAndSnareAudio(i, beatPattern);
        }
        if (i == SIZE) {
            // The beat is over: stop its timer, then start the fill on this same step.
            clearInterval(beatInterval);
            playFillPattern(interval, fillPattern);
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

function playFillPattern(interval, fillPattern) {
    let i = 0;

    FloorElement.volume = volumes.FloorVolume;
    SnareElement.volume = volumes.snareVolume;
    Tom1Element.volume = volumes.tom1Volume;
    Tom2Element.volume = volumes.tom2Volume;
    CrashElement.volume = volumes.crashVolume;

    const playNextFill = () => {
        marker(i, true);

        if (i == SIZE) {
            CrashElement.currentTime = 0;
            CrashElement.play();
            clearInterval(fillInterval);

            stillPlaying = false;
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

// Highlights step i (0 to SIZE - 1) of the beat or the fill. i == SIZE is the end.
function marker(i, fromFill) {

    // Each sheet lays its notes out in SIZE equal columns, so a percentage of the
    // sheet stays on the note at any width. After the last note, mark the end line.
    const notes = document.getElementById(fromFill ? "Tom1container" : "HHcontainer");
    // The + 0.5 points at the middle of the column, where the note is drawn.
    const column = i < SIZE ? i + 0.5 : SIZE;

    // Move the marker into the sheet being played, so its height matches that sheet.
    notes.parentElement.appendChild(theMarker);
    theMarker.style.left = `${100 * column / SIZE}%`;
    theMarker.style.visibility = "visible";
}
