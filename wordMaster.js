
const ANSWER_LENGTH = 5;
const GET_WORD_URL = "https://words.dev-apis.com/word-of-the-day";
const POST_GUESS_URL = "https://words.dev-apis.com/validate-word";
let wordCount = 0;
let letterCount = 0;
let word = "";
let answer = "";
const letters = document.querySelectorAll(".board-letter");

function handleKeyPress(letter) {
    //console.log("handleKeyPress " + letter);
    if(letterCount < 5) {
        word += letter.toUpperCase();
        letters[wordCount * ANSWER_LENGTH + letterCount].innerText = letter;
        letterCount++;
    }
}

function wordResponse() {
    let charSet = "";
    for(let i = 0; i < ANSWER_LENGTH; i++) {
        //find duplicates
        if(answer[i] === word[i]) {
            letters[wordCount * ANSWER_LENGTH + i].classList.add("correct");
        }
        else if (answer.includes(word[i]) && !charSet.includes(word[i])) {
            letters[wordCount * ANSWER_LENGTH + i].classList.add("close");
        }
        else {
            letters[wordCount * ANSWER_LENGTH + i].classList.add("wrong");
        }
        charSet += word[i]
    }
}

function gameWon() {
    for(let i = 0; i < ANSWER_LENGTH; i++) {
        //find duplicates
        if(answer[i] === word[i]) {
            letters[wordCount * ANSWER_LENGTH + i].classList.add("correct");
        }
    }
}

async function sendWord() {
    console.log("sendWord: " + word);
    const promise = await fetch (POST_GUESS_URL, {
        method: "POST",
        body: JSON.stringify({ "word": word })    
    });
    const response = await promise.json();
    console.log("Response from server: ", response);
    // Reset for next word
    if(response.validWord) {
        console.log("The word " + word + " is a valid word.");
        wordResponse();
        word = "";
        wordCount++;
        letterCount = 0;
    } else {
        for(let i = 0; i < ANSWER_LENGTH; i++) {
            letters[wordCount * ANSWER_LENGTH + i ].classList.remove("invalid");

        // long enough for the browser to repaint without the "invalid class" so we can then add it again
            setTimeout(
            () => letters[wordCount * ANSWER_LENGTH + i ].classList.add("invalid"),
            10);
        }   
    }
}

function handleBackspace() {
    console.log("handleBackspace");
    if(letterCount > 0) {
        letters[wordCount * ANSWER_LENGTH + letterCount - 1].innerText = "";
        letterCount--;
        word = word.slice(0, -1);
    }
}

function isLetter(letter) {
  return /^[a-zA-Z]$/.test(letter);
}

async function init() {
    const response = await fetch(GET_WORD_URL);
    const responseObj = await response.json();
    answer = responseObj.word.toUpperCase();
    console.log("The word of the day is: " + answer);
    document
        .addEventListener("keydown", function (event) {
            //console.log("Key down event: " + event.key);
            if(event.key === "Enter" && letterCount === 5) {
                if (word === answer){
                    gameWon();
                    setTimeout(1000);
                    alert("Congratulations! You guessed the word!");
                }
                else {
                    sendWord();
                }
            } else if(event.key === "Backspace") {
                handleBackspace();
            } else if(isLetter(event.key)) {
                handleKeyPress(event.key);
            }
        });
}

init();