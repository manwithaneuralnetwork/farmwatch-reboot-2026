const promptInput = document.getElementById("promptInput");
const askButton = document.getElementById("askButton");
const responseBox = document.getElementById("responseBox");

const farmerImage = document.getElementById('farmerImage');

var firstInteraction = true;
var isThinking = false;

// conversation history
var conversationHistory = []; // Store conversation history
function updateConversationHistory(userInput, botResponse) {
    conversationHistory.push({ user: userInput, bot: botResponse });
    if (conversationHistory.length > 12) { // Limit history to last few interactions
        conversationHistory.shift();
    }
}
function getHistoryAsString() {
    return conversationHistory.map(entry => `User: ${entry.user}\nBot: ${entry.bot}`).join("\n\n");
}

// ui fx
function startSimpleDots(callback) {
  let count = 0;
  const intervalId = setInterval(() => {
    // Cycles: 1, 2, 3, then back to 1
    count = (count % 3) + 1;
    callback(".".repeat(count));
  }, 500);

  return () => clearInterval(intervalId);
}

async function promptChatbot() {
    if (firstInteraction) {
      responseBox.textContent = "";
      firstInteraction = false;
    }
    if (isThinking) {
        return; // Prevent multiple simultaneous prompts
    }
    isThinking = true;

    if (promptInput.value.trim() === "") {
        isThinking = false;
        return; // Don't send empty prompts
    } else if (promptInput.value === "dev test") {
        // writes chat history to response box for testing
        isThinking = false;
        responseBox.textContent = getHistoryAsString();
        return;
    }

    // engineer the prompt + add conversation history for better context
    var prompt = `You are FarmWatch, an AI assistant designed to help farmers prepare for wildfires by providing 
                    personalized advice based on their specific circumstances. You need to ask the user questions to 
                    better understand their situation and provide tailored recommendations, while also providing advice on 
                    things they've already told you. Your job is to be concise, ask questions, and provide advice regarding 
                    wildfire preparedness, but be sure to be friendly and considerate. Recommend expert help when necessary and 
                    be sure to compliment users when they make smart decisions in their wildfire preparedness efforts. 
                    Only respond with the text of your answer (don't include "FarmWatch:" in your response, as the UI will
                    handle that). Here is your conversation history between you and the user so far. The conversation is 
                    smooth and continuous, without long breaks between interactions. Greet the user if there's no chat history.
                    \n\n${getHistoryAsString()}\n`;

    prompt = prompt + "\n\nHere is the user's new prompt: " + promptInput.value;

    var currentText = responseBox.innerHTML;

    // constructs the response box text while bot is thinking
    var rawUserText = promptInput.value;
    var userText = `<span class="user">You: </span>${promptInput.value}`;
    var botWaitingText = `<span class="bot">FarmWatch:</span> Let me think about that...`;
    responseBox.innerHTML = currentText + userText + "<br><br>" + botWaitingText + "<br><br>";

    responseBox.scrollTop = responseBox.scrollHeight;

    promptInput.value = "";

    // dots animation
    var stopDots = startSimpleDots(dots => {
        botWaitingText = `<span class="bot">FarmWatch:</span> Let me think about that${dots}`;
        responseBox.innerHTML = currentText + userText + "<br><br>" + botWaitingText + "<br><br>";
        responseBox.scrollTop = responseBox.scrollHeight;
    });

    farmerImage.src = "man_3.png";

    // request to backend for response from local LLM
    const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
    });

    stopDots();

    const data = await response.json();

    // constructs the final response box text with the bot's answer
    var botText = `<span class="bot">FarmWatch: </span>${data.reply}`;
    responseBox.innerHTML = currentText + userText + "<br><br>" + botText + "<br><br>";
    responseBox.scrollTop = responseBox.scrollHeight;

    farmerImage.src = "man_2.png";

    updateConversationHistory(rawUserText, data.reply);
    isThinking = false;
}

// regular click
askButton.addEventListener("click", promptChatbot);
// detect enter key press in input field
promptInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        promptChatbot();
    };
})