import { LitElement, html, css } from 'lit';
import { GeminiService } from '../services/gemini.js';
import { ChatHistoryService } from '../services/chat-history.js';
import './chat-bubble.js';

export class ChatView extends LitElement {
    static styles = css`
        :host {
            flex: 1;
            display: flex;
            flex-direction: column;
            background-color: #ffffff;
            position: relative;
        }

        .header {
            height: 64px;
            border-bottom: 1px solid #f1f5f9;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 24px;
            background: #fff;
            z-index: 10;
        }

        .header h2 {
            font-size: 0.95rem;
            margin: 0;
            color: #334155;
            font-weight: 600;
        }

        .export-btn {
            background-color: #fff;
            border: 1px solid #e2e8f0;
            padding: 8px 14px;
            border-radius: 8px;
            font-size: 0.8rem;
            cursor: pointer;
            color: #475569;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            gap: 6px;
            font-weight: 500;
        }

        .export-btn:hover {
            background-color: #f8fafc;
            border-color: #cbd5e1;
            color: #1e293b;
        }

        .messages-container {
            flex: 1;
            overflow-y: auto;
            padding: 32px 24px;
            display: flex;
            flex-direction: column;
            gap: 24px;
        }

        .input-area {
            padding: 24px;
            background: #fff;
            border-top: 1px solid #f1f5f9;
        }

        .input-wrapper {
            max-width: 800px;
            margin: 0 auto;
            display: flex;
            gap: 12px;
            background: #f8fafc;
            padding: 10px 16px;
            border-radius: 14px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 1px 3px rgba(0,0,0,0.02);
            align-items: flex-end;
        }

        textarea {
            flex: 1;
            border: none;
            background: transparent;
            resize: none;
            padding: 8px 0;
            font-family: inherit;
            font-size: 0.95rem;
            max-height: 200px;
            outline: none;
            color: #1e293b;
            line-height: 1.5;
        }

        .send-btn {
            background-color: #3b82f6;
            color: white;
            border: none;
            width: 36px;
            height: 36px;
            border-radius: 10px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
            margin-bottom: 2px;
        }

        .send-btn:hover:not(:disabled) {
            background-color: #2563eb;
            transform: scale(1.05);
        }

        .send-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
        }

        .empty-state {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: #94a3b8;
            text-align: center;
            gap: 16px;
        }

        .empty-state svg {
            width: 56px;
            height: 56px;
            color: #e2e8f0;
        }

        .empty-state p {
            max-width: 300px;
            font-size: 0.9rem;
            line-height: 1.6;
        }
    `;

    static properties = {
        chat: { type: Object },
        isLoading: { type: Boolean },
        inputValue: { type: String }
    };

    constructor() {
        super();
        this.gemini = new GeminiService();
        this.history = new ChatHistoryService();
        this.isLoading = false;
        this.inputValue = '';
    }

    updated(changedProperties) {
        if (changedProperties.has('chat') || this.isLoading) {
            this.scrollToBottom();
        }
    }

    scrollToBottom() {
        setTimeout(() => {
            const container = this.renderRoot.querySelector('.messages-container');
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        }, 50);
    }

    handleInput(e) {
        this.inputValue = e.target.value;
        const target = e.target;
        target.style.height = 'auto';
        target.style.height = `${target.scrollHeight}px`;
    }

    async handleSend() {
        if (!this.inputValue.trim() || this.isLoading || !this.chat) return;

        const text = this.inputValue.trim();
        this.inputValue = '';
        
        // Save user message
        this.history.addMessage(this.chat.id, 'user', text);
        this.dispatchEvent(new CustomEvent('messages-updated'));

        this.isLoading = true;

        try {
            const response = await this.gemini.sendMessage(this.chat.messages, text);
            this.history.addMessage(this.chat.id, 'model', response);
        } catch (error) {
            this.history.addMessage(this.chat.id, 'model', `**Error:** ${error.message}`);
        } finally {
            this.isLoading = false;
            this.dispatchEvent(new CustomEvent('messages-updated'));
        }
    }

    handleKeydown(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.handleSend();
        }
    }

    handleExport() {
        if (!this.chat || this.chat.messages.length === 0) return;

        const content = this.chat.messages.map(m => {
            const label = m.role === 'user' ? '### User' : '### Gemini';
            return `${label}\n${m.text}\n`;
        }).join('\n---\n\n');

        const blob = new Blob([`# ${this.chat.name}\n\n${content}`], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.chat.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
        a.click();
        URL.revokeObjectURL(url);
    }

    render() {
        if (!this.chat) return html`<div class="empty-state">Select or create a chat to begin.</div>`;

        return html`
            <div class="header">
                <h2>${this.chat.name}</h2>
                <button class="export-btn" @click="${this.handleExport}" ?disabled="${this.chat.messages.length === 0}">
                    <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    Export MD
                </button>
            </div>

            <div class="messages-container">
                ${this.chat.messages.length === 0 ? html`
                    <div class="empty-state">
                        <svg fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48L4.32 21l3.52-.88a9.123 9.123 0 004.16 1.13z"></path></svg>
                        <p>Welcome to Gemini Chat. Type a message below to start a conversation.</p>
                    </div>
                ` : this.chat.messages.map(m => html`
                    <chat-bubble .role="${m.role}" .text="${m.text}"></chat-bubble>
                `)}
                
                ${this.isLoading ? html`
                    <chat-bubble role="model" text="" .isTyping="${true}"></chat-bubble>
                ` : ''}
            </div>

            <div class="input-area">
                <div class="input-wrapper">
                    <textarea 
                        placeholder="Message Gemini..." 
                        .value="${this.inputValue}"
                        @input="${this.handleInput}"
                        @keydown="${this.handleKeydown}"
                        rows="1"
                    ></textarea>
                    <button class="send-btn" ?disabled="${!this.inputValue.trim() || this.isLoading}" @click="${this.handleSend}">
                        <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"></path></svg>
                    </button>
                </div>
            </div>
        `;
    }
}

customElements.define('chat-view', ChatView);