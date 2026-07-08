

const promptInput = document.getElementById("prompt");
const sendBtn = document.getElementById("sendBtn");
const chatBox = document.getElementById("chatBox");
const historyList = document.getElementById("historyList");
const newChatBtn = document.getElementById("newChatBtn");

let chats = JSON.parse(localStorage.getItem("geminiChats")) || [];

let currentChat = [];
let currentChatIndex = -1;
function saveChats(){

    localStorage.setItem(
        "geminiChats",
        JSON.stringify(chats)
    );

}
function addMessage(text,sender){

    const message=document.createElement("div");

    message.classList.add("message");

    message.classList.add(sender);

    message.innerText=text;

    chatBox.appendChild(message);

    chatBox.scrollTop=chatBox.scrollHeight;

}
function loadChat(index){

    chatBox.innerHTML="";

    currentChatIndex=index;

    currentChat=chats[index];

    currentChat.forEach(msg=>{

        addMessage(msg.text,msg.sender);

    });

}

async function askGemini(prompt) {

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        }
    );

    const data = await response.json();

    return data.candidates[0].content.parts[0].text;
}
sendBtn.addEventListener("click", async () => {

    const prompt = promptInput.value.trim();

    if (!prompt) return;

    // If no chat is selected, create a new one
    if (currentChatIndex === -1) {

        currentChat = [];

        chats.push(currentChat);

        currentChatIndex = chats.length - 1;

        renderHistory();
    }

    addMessage(prompt, "user");

    currentChat.push({
        sender: "user",
        text: prompt
    });

    promptInput.value = "";

    const reply = await askGemini(prompt);

    addMessage(reply, "bot");

    currentChat.push({
        sender: "bot",
        text: reply
    });

    saveChats();

});
newChatBtn.addEventListener("click", () => {

    chatBox.innerHTML = "";

    currentChat = [];

    currentChatIndex = -1;

});

function renderHistory() {

    historyList.innerHTML = "";

    chats.forEach((chat, index) => {

        const item = document.createElement("div");
        item.classList.add("history-item");

        // Chat Title
        const title = document.createElement("span");
       title.innerText = chat.length > 0
    ? chat[0].text.substring(0, 20) + "..."
    : "New Chat";

        // Delete Button
        const deleteBtn = document.createElement("button");
        deleteBtn.innerHTML = "🗑️";
        deleteBtn.classList.add("delete-btn");

        // Open Chat
        title.onclick = () => {
            loadChat(index);
        };

        // Delete Chat
       deleteBtn.onclick = (e) => {

    e.stopPropagation();

    if (!confirm("Delete this chat?")) return;

    chats.splice(index, 1);

    saveChats();

    renderHistory();

    chatBox.innerHTML = "";

    currentChat = [];
    currentChatIndex = -1;
};
        item.appendChild(title);
        item.appendChild(deleteBtn);

        historyList.appendChild(item);

    });

}
renderHistory();