let currentChatId = null;

function openChat(chatId, name) {
    currentChatId = chatId;
    document.getElementById('currentChatName').textContent = name;
    document.getElementById('messageInput').disabled = false;
    document.getElementById('sendBtn').disabled = false;
    const messages = [
        { id: 1, sender: 'employer', text: 'Xin chào! Cảm ơn bạn đã quan tâm.', time: '10:30' },
        { id: 2, sender: 'user', text: 'Dạ vâng, cảm ơn anh/chị.', time: '10:32' }
    ];
    displayMessages(messages);
}

function displayMessages(messages) {
    const container = document.getElementById('messagesArea');
    if (!container) return;
    container.innerHTML = messages.map(msg => `<div class="message ${msg.sender}"><div class="message-content">${msg.text}</div><div class="message-time">${msg.time}</div></div>`).join('');
    container.scrollTop = container.scrollHeight;
}

function sendMessage() {
    if (!currentChatId) return;
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    if (!text) return;
    const container = document.getElementById('messagesArea');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user';
    msgDiv.innerHTML = `<div class="message-content">${text}</div><div class="message-time">Vừa xong</div>`;
    container.appendChild(msgDiv);
    input.value = '';
    container.scrollTop = container.scrollHeight;
    setTimeout(() => {
        const reply = document.createElement('div');
        reply.className = 'message employer';
        reply.innerHTML = `<div class="message-content">Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm.</div><div class="message-time">Vừa xong</div>`;
        container.appendChild(reply);
        container.scrollTop = container.scrollHeight;
    }, 1000);
}

function startNewChat() { showToast('Tính năng đang phát triển', 'info'); }