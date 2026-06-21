let conversationHistory = [];

const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add the user's message to UI and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });

  // Clear the input field
  input.value = '';

  // Show a temporary "Thinking..." bot message in the UI
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  try {
    // Send the conversation history to the API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation: conversationHistory })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data && data.result) {
      const reply = data.result;
      // Add model's reply to history
      conversationHistory.push({ role: 'model', text: reply });
      
      // Replace the "Thinking..." text with the formatted markdown HTML
      if (typeof marked !== 'undefined') {
        thinkingMessageElement.innerHTML = marked.parse(reply);
      } else {
        thinkingMessageElement.textContent = reply;
      }
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error fetching chat response:', error);
    thinkingMessageElement.textContent = 'Failed to get response from server.';
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.style.whiteSpace = 'pre-wrap'; // Preserve line breaks in Gemini responses
  msg.textContent = text;
  
  // Create a clearing div for float layout (handles floated messages stacking correctly)
  const wrapper = document.createElement('div');
  wrapper.style.clear = 'both';
  wrapper.appendChild(msg);

  chatBox.appendChild(wrapper);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}