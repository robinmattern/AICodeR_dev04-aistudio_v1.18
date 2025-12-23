import { LitElement, html, css } from 'lit';
import './components/sidebar.js';
import './components/chat-view.js';
import { ChatHistoryService } from './services/chat-history.js';

class GeminiChatApp extends LitElement {
    static styles = css`
        :host {
            display: flex;
            width: 100vw;
            height: 100vh;
            overflow: hidden;
        }
        
        .layout {
            display: flex;
            flex: 1;
            width: 100%;
            height: 100%;
        }

        @media (max-width: 768px) {
            .layout {
                flex-direction: column;
            }
        }
    `;

    static properties = {
        currentChatId: { type: String },
        chats: { type: Array }
    };

    constructor() {
        super();
        this.historyService = new ChatHistoryService();
        this.chats = this.historyService.getChats();
        this.currentChatId = this.historyService.getCurrentChatId();
    }

    handleSelectChat(e) {
        const id = e.detail.id;
        this.currentChatId = id;
        this.historyService.setCurrentChatId(id);
    }

    handleNewChat() {
        const newChat = this.historyService.createNewChat();
        this.chats = [...this.historyService.getChats()];
        this.currentChatId = newChat.id;
    }

    handleRenameChat(e) {
        const { id, name } = e.detail;
        this.historyService.renameChat(id, name);
        this.chats = [...this.historyService.getChats()];
    }

    handleDeleteChat(e) {
        const { id } = e.detail;
        this.historyService.deleteChat(id);
        this.chats = [...this.historyService.getChats()];
        if (this.currentChatId === id) {
            this.currentChatId = this.chats[0]?.id || null;
            this.historyService.setCurrentChatId(this.currentChatId);
        }
    }

    handleMessagesUpdate() {
        this.chats = [...this.historyService.getChats()];
    }

    render() {
        const currentChat = (this.chats || []).find(c => c.id === this.currentChatId);

        return html`
            <div class="layout">
                <chat-sidebar 
                    .chats="${this.chats}" 
                    .activeId="${this.currentChatId}"
                    @select-chat="${this.handleSelectChat}"
                    @new-chat="${this.handleNewChat}"
                    @rename-chat="${this.handleRenameChat}"
                    @delete-chat="${this.handleDeleteChat}"
                ></chat-sidebar>
                
                <chat-view 
                    .chat="${currentChat}"
                    @messages-updated="${this.handleMessagesUpdate}"
                ></chat-view>
            </div>
        `;
    }
}

if (!customElements.get('gemini-chat-app')) {
    customElements.define('gemini-chat-app', GeminiChatApp);
}