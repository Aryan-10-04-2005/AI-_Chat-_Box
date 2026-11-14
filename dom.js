export function renderNewMessage(text, role) {
    const conversationContainer = document.getElementById("conversation")
    const newArticle = document.createElement("article")
    newArticle.classList.add(role === "assistant" ? "ai-message" : "user-message")
    const newParagraph = document.createElement("p")
    newParagraph.textContent = text
    newArticle.append(newParagraph)
    conversationContainer.append(newArticle)
    scrollToBottom(conversationContainer)
}

function scrollToBottom(conversation) {
    requestAnimationFrame(() => {
        if (conversation) {
            conversation.scrollTo({
                top: conversation.scrollHeight,
                behavior: "smooth"
            })
        }
    });
}