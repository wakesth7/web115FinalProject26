// DOM element references
const paragraph1 = document.getElementById("paragraph1");
const paragraph2 = document.getElementById("paragraph2");
const paragraph3 = document.getElementById("paragraph3");

const storyImage = document.getElementById("story-image");

const choiceOne = document.getElementById("choice-one");
const choiceTwo = document.getElementById("choice-two");
const choiceThree = document.getElementById("choice-three");

const inventoryList = document.getElementById("inventory-list");
const clueCountDisplay = document.getElementById("clue-count");

const journalLog = document.getElementById("journal-log");

const storyInput = document.getElementById("story-input");
const submitAnswer = document.getElementById("submit-answer");

const tooltip = document.getElementById("tooltip");

// Basic game state
let currentScene = 0;
let score = 0;
let inventory = [];
let gameOver = false;

let basementSearched = false;
let kitchenSearched = false;
let studySearched = false;

let inConfrontation = false;
let breakerPuzzleActive = false;
let breakerAttempts = 0;
let investigationTimerStarted = false;
let currentHint = "";
let powerRestored = false;

let currentStage = "opening";
// Change the story image.
function changeImage(filename) {
    if (!filename){
        storyImage.style.display = "none";
    }
    else {
            storyImage.style.display = "block";
            storyImage.src = "images/" + filename;
    }
}

// Update the player's score.
// /function updateScore(amount) {
//     score += amount;
//     scoreDisplay.textContent = score;
// }

// Add an item to the inventory.
function addToInventory(itemName) {
    inventory.push(itemName);

    const listItem = document.createElement("li");
    listItem.textContent = itemName;

    inventoryList.appendChild(listItem);

    clueCountDisplay.textContent = inventory.length;

}

// Add a new entry to the journal.
function addJournalEntry(text) {
    const entry = document.createElement("p");
    entry.textContent = text;

    journalLog.appendChild(entry);
}

// Display story text in the three paragraph areas.
function displayStoryText(text1, text2, text3) {
    paragraph1.textContent = text1;
    paragraph2.textContent = text2;
    paragraph3.textContent = text3;
}
// Handle the first choice button.
choiceOne.addEventListener("click", function () {
    if (gameOver) {
        return;
    }

     if (currentStage === "opening") {
        currentStage = "gas-station";
        showGasStation();
        return;
    }

     if (currentStage === "gas-station") {
        currentStage = "cabin-arrival";
        showCabinArrival();
        return;
    }

     if (currentStage === "cabin-arrival") {
        currentStage = "investigation";
        showInvestigationChoice();

        choiceTwo.style.display = "inline-block";
        choiceThree.style.display = "inline-block";

        return;
    }

    if (currentStage === "investigation-complete") {
        currentStage = "confrontation";

        choiceTwo.style.display = "inline-block";
        choiceThree.style.display = "inline-block";

        showConfrontation();
        return;
    }

    if (inConfrontation) {
        showInnocentSuspectEnding();
    } else {
        showBasement();
    }
});

choiceTwo.addEventListener("click", function () {
    if (gameOver) {
        return;
    }

    if (inConfrontation) {
        showTrueCulpritEnding();
    } else {
        showKitchen();
    }
});

choiceThree.addEventListener("click", function () {
    if (gameOver) {
        return;
    }

    if (inConfrontation) {
        showFalseAccusationEnding();
    } else {
        showStudy();
    }
});

// Validate typed user input.
function validateStoryInput(input) {
    const pattern = /^[A-Za-z0-9 ]+$/;

    return pattern.test(input);
}

// Handle submitted text input.
submitAnswer.addEventListener("click", function () {
    const userAnswer = storyInput.value.trim();

    if (userAnswer === "") {
        addJournalEntry("Please enter an answer.");
        return;
    }

    if (!validateStoryInput(userAnswer)) {
        addJournalEntry("Please use only letters, numbers, and spaces.");
        return;
    }

    if (breakerPuzzleActive) {
        if (userAnswer.toUpperCase() === "FUSE") {
            addJournalEntry("The breaker box unlocks and the power comes back on.");
            breakerPuzzleActive = false;
            breakerAttempts = 0;
            powerRestored = true;

            checkInvestigationComplete();
        } else {
            breakerAttempts++;

            addJournalEntry("That password did not work.");

            if (breakerAttempts >= 3) {
                breakerPuzzleActive = false;
                showTrappedInDarkEnding();
            }
        }
    }

    storyInput.value = "";
});

// Keyboard controls.
document.addEventListener("keydown", function (event) {
    if (gameOver) {
        return;
    }

    if (event.key === "ArrowLeft") {
        addJournalEntry("Left arrow pressed.");
    } else if (event.key === "ArrowRight") {
        addJournalEntry("Right arrow pressed.");
    } else if (event.key === " ") {
        addJournalEntry("Spacebar pressed.");
    }
});

// Show a hint when the user hovers over the story image.
storyImage.addEventListener("mouseover", function (event) {
    if (currentHint !== "") {
        tooltip.textContent = currentHint;
        tooltip.style.display = "block";
        tooltip.style.left = event.pageX + 10 + "px";
        tooltip.style.top = event.pageY - 10 + "px";
    }
});

// Hide the hint when the mouse leaves the story image.
storyImage.addEventListener("mouseout", function () {
    tooltip.style.display = "none";
});
// Delayed story event.
function startDelayedEvent() {
    setTimeout(function () {
        if (!gameOver) {
            addJournalEntry("A delayed event occurred.");
        }
    }, 3000);
}

// Countdown timer framework.
let countdown = 10;
let countdownTimer;

function startCountdown() {
    countdown = 300;

    addJournalEntry("You have five minutes to complete your investigation.");

    countdownTimer = setInterval(function () {
        countdown--;

        console.log("Time remaining:", countdown);

        if (countdown === 120) {
            addJournalEntry("Time is running out. Make sure you have collected all the evidence.");
        }

        if (countdown === 60) {
            addJournalEntry("Only one minute remains to finish your investigation.");
        }

        if (countdown <= 0) {
            clearInterval(countdownTimer);

            if (!gameOver) {
                showColdCaseEnding();
            }
        }
    }, 1000);
}

function getGameState() {
    return {
        currentScene: currentScene,
        score: score,
        inventory: inventory,
        gameOver: gameOver
    };
}

function saveCurrentGame() {
    const gameState = getGameState();
    saveGame(gameState);
}

function loadSavedGame() {
    const savedState = loadGame();

    if (savedState !== null) {
        currentScene = savedState.currentScene;
        score = savedState.score;
        inventory = savedState.inventory;
        gameOver = savedState.gameOver;

        clueCountDisplay.textContent = inventory.length;

        inventoryList.innerHTML = "";

        for (let item of inventory) {
            const listItem = document.createElement("li");
            listItem.textContent = item;
            inventoryList.appendChild(listItem);
        }

        addJournalEntry("Saved game loaded.");
    }
}

function showOpening() {
    displayStoryText(
        "You and six of your closest college friends decide to take one last trip together after graduation.",
        "The group rents Blackwood Cabin for the weekend, even though a pretty bad winter storm is on the way.",
        "Before heading to the cabin, everyone stops at a nearby gas station to grab some last-minute supplies."
    );

    changeImage("huntedCabin.png");

    choiceOne.textContent = "Continue";
    choiceTwo.style.display = "none";
    choiceThree.style.display = "none";
}

function showGasStation() {
    displayStoryText(
        "At the gas station, the group meets Budd Lynn, one of the local attendants.",
        "While talking with the group, Budd notices some of their expensive jewelry and finds out that they are staying at Blackwood Cabin.",
        "After getting everything they need, the group leaves the gas station and heads to the cabin."
    );

    changeImage("gasStation.png");

    choiceOne.textContent = "Continue";
    choiceTwo.style.display = "none";
    choiceThree.style.display = "none";
}

function showCabinArrival() {
    displayStoryText(
        "Once everyone gets settled in, the group puts their watches, emergency cash, and graduation gifts inside the cabin's wall safe.",
        "Later that night, the storm gets worse and suddenly knocks out the power.",
        "When the backup lights come on, everyone realizes that the safe is wide open and everything inside is gone."
    );

    changeImage("cabinSafe.png");

    choiceOne.textContent = "Continue";
    choiceTwo.style.display = "none";
    choiceThree.style.display = "none";
}

function showInvestigationChoice() {
    displayStoryText(
        "With the roads covered in snow, nobody is going anywhere until the storm passes.",
        "You decide to look around the cabin and try to figure out what happened to everyone's belongings.",
        "Where do you want to investigate first?"
    );

    changeImage("lookAroundCabin.png");

        if (!investigationTimerStarted) {
            startCountdown();
            investigationTimerStarted = true;
}
    choiceOne.textContent = "Search Basement";
    choiceTwo.textContent = "Search Kitchen";
    choiceThree.textContent = "Search Study";
}

function showBasement() {
    displayStoryText(
        "You head down to the basement and quickly notice that something does not look right.",
        "The cellar window has a broken latch, and nearby you find what looks like a size 12 work boot print.",
        "When you look outside, you also notice large tire tracks and leaked coolant in the snow."
    );
    changeImage("basementSearch.png")

    currentHint = "I am a four-letter word and I live inside a fuse box. When I go out, the lights go out! What am I?";

    if (!basementSearched) {
        breakerPuzzleActive = true;

        addJournalEntry("The breaker box needs a 4-letter password. Hover over the image for a hint, then enter your answer below.");

        addToInventory("Broken Cellar Latch");
        addToInventory("Size 12 Boot Print");
        addToInventory("Tire Tracks and Coolant");

        basementSearched = true;
    }
    checkInvestigationComplete();
}

function showKitchen() {
    displayStoryText(
        "You head back toward the kitchen and start asking everyone what they remember from the night.",
        "Mike and Dustin both remember hearing what sounded like an old truck driving away during the blackout.",
        "Sophie remembers sharing the safe passcode at the gas station, and Julie remembers Budd mentioning that his grandfather once owned the cabin."
    );

    changeImage("friendsDiscussion.png");

    currentHint = "Pay attention to what each friend remembers.";

    if (!kitchenSearched) {
        addToInventory("Old Truck Testimony");
        addToInventory("Shared Passcode Clue");
        addToInventory("Budd Family Connection");

        kitchenSearched = true;
    }
    checkInvestigationComplete();
}

function showStudy() {
    displayStoryText(
        "You search the study where the safe is located and look for anything that might explain how it was opened.",
        "After checking the safe's information, you discover that the temporary passcode was used at 9:42 PM.",
        "That means whoever opened the safe probably knew the code instead of breaking into it."
    );

    changeImage("safeAccess942pm.png");
    currentHint = "Check the time the safe was opened.";

    if (!studySearched) {
        addToInventory("Safe Audit Log");
        addJournalEntry("The safe was opened with a temporary passcode at 9:42 PM.");
        studySearched = true;
    }
    checkInvestigationComplete();
}

function checkInvestigationComplete() {
    if (basementSearched && kitchenSearched && studySearched && powerRestored) {
        clearInterval(countdownTimer);

        choiceOne.textContent = "Continue to Accusation";
        choiceTwo.style.display = "none";
        choiceThree.style.display = "none";

        currentStage = "investigation-complete";
    }
}

function showConfrontation() {
    inConfrontation = true;
    
    displayStoryText(
        "After searching the cabin and gathering clues, everyone comes together to talk about what you found.",
        "The evidence points to someone who knew the cabin, knew the safe passcode, and had a way to get inside through the cellar.",
        "Now you have to decide who you think stole everything."
    );

    changeImage("");
    currentHint = "Consider who knew the passcode and the cabin layout.";

    choiceOne.textContent = "Accuse Sophie";
    choiceTwo.textContent = "Accuse Budd";
    choiceThree.textContent = "Make Another Accusation";
}

function showInnocentSuspectEnding() {
    gameOver = true;

    displayStoryText(
        "You decide to accuse Sophie because she knew the safe passcode.",
        "After looking over the evidence again, it becomes clear that Sophie did not steal anything.",
        "By focusing on the wrong person, you gave the real thief a chance to get away."
    );

    endGame();
}

function showTrueCulpritEnding() {
    gameOver = true;

    displayStoryText(
        "You put all of the clues together: the broken cellar latch, the boot print, the truck, the passcode, and Budd's knowledge of the cabin.",
        "Everything points back to Budd as the person who entered the cabin and emptied the safe.",
        "You figured it out and found the true culprit."
    );
    endGame();
}

function showFalseAccusationEnding() {
    gameOver = true;

    displayStoryText(
        "You make your accusation, but you do not have enough evidence to prove it.",
        "Everyone realizes that there are still important clues that were missed during the investigation.",
        "The mystery remains unsolved."
    );
    endGame();
}

function showTrappedInDarkEnding() {
    gameOver = true;

    displayStoryText(
        "You are unable to get the cabin's systems working again before the storm gets even worse.",
        "Without the security information, there is not enough evidence to continue the investigation.",
        "The group has no choice but to wait out the rest of the storm in the dark."
    );

    changeImage("trappedEnding.png");

    endGame();
}

function showColdCaseEnding() {
    gameOver = true;

    displayStoryText(
        "Morning finally arrives before you are able to collect enough evidence.",
        "The roads reopen and everyone can finally leave, but the stolen items are never found.",
        "What happened at Blackwood Cabin remains a mystery."
    );
    endGame();
}

function endGame() {
    choiceOne.style.display = "none";
    choiceTwo.style.display = "none";
    choiceThree.style.display = "none";

    storyInput.disabled = true;
    submitAnswer.disabled = true;
    
    currentHint = "";
    tooltip.style.display = "none"; 
}
showOpening();
