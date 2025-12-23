export class ChatHistoryService {
    constructor() {
        this.STORAGE_KEY = 'gemini_chat_history_v1_18';
        this.CURRENT_ID_KEY = 'gemini_chat_current_id_v1_18';
        this.data = this._load();
    }

    _load() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error("Failed to parse stored chat history", e);
            }
        }
        const initialChat = this._createTemplate('Welcome to Gemini Chat');
        const data = [initialChat];
        this._save(data);
        return data;
    }

    _save(data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
        this.data = data;
    }

    _createTemplate(name) {
        return {
            id: crypto.randomUUID(),
            name: name || `Chat ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            messages: [],
            createdAt: new Date().toISOString()
        };
    }

    getChats() {
        return this.data;
    }

    getCurrentChatId() {
        return localStorage.getItem(this.CURRENT_ID_KEY) || (this.data.length > 0 ? this.data[0].id : null);
    }

    setCurrentChatId(id) {
        localStorage.setItem(this.CURRENT_ID_KEY, id);
    }

    createNewChat() {
        const newChat = this._createTemplate();
        const newData = [newChat, ...this.data];
        this._save(newData);
        this.setCurrentChatId(newChat.id);
        return newChat;
    }

    renameChat(id, newName) {
        const newData = this.data.map(chat => 
            chat.id === id ? { ...chat, name: newName } : chat
        );
        this._save(newData);
    }

    deleteChat(id) {
        const newData = this.data.filter(chat => chat.id !== id);
        if (newData.length === 0) {
            const fresh = this._createTemplate('Main Chat');
            newData.push(fresh);
        }
        this._save(newData);
    }

    addMessage(chatId, role, text) {
        const newData = this.data.map(chat => {
            if (chat.id === chatId) {
                return {
                    ...chat,
                    messages: [...chat.messages, { 
                        role, 
                        text, 
                        timestamp: new Date().toISOString() 
                    }]
                };
            }
            return chat;
        });
        this._save(newData);
    }
}