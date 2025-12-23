import { LitElement, html, css } from 'lit';

export class ChatSidebar extends LitElement {
    static styles = css`
        :host {
            width: 280px;
            background-color: #0f172a;
            color: #f8fafc;
            display: flex;
            flex-direction: column;
            border-right: 1px solid #1e293b;
            transition: all 0.3s ease;
        }

        .header {
            padding: 24px 20px;
            font-size: 1rem;
            font-weight: 700;
            border-bottom: 1px solid #1e293b;
            display: flex;
            justify-content: space-between;
            align-items: center;
            letter-spacing: -0.025em;
        }

        .new-chat-btn {
            background-color: #3b82f6;
            color: white;
            border: none;
            padding: 12px;
            margin: 16px;
            border-radius: 10px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .new-chat-btn:hover {
            background-color: #2563eb;
            transform: translateY(-1px);
        }

        .chat-list {
            flex: 1;
            overflow-y: auto;
            padding: 8px;
        }

        .chat-item {
            padding: 10px 12px;
            border-radius: 8px;
            cursor: pointer;
            margin-bottom: 4px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            transition: background 0.2s;
            color: #94a3b8;
        }

        .chat-item:hover {
            background-color: #1e293b;
            color: #f8fafc;
        }

        .chat-item.active {
            background-color: #334155;
            color: #f8fafc;
        }

        .chat-name {
            flex: 1;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            font-size: 0.875rem;
            margin-right: 8px;
        }

        .actions {
            display: none;
            gap: 4px;
        }

        .chat-item:hover .actions {
            display: flex;
        }

        .action-btn {
            background: none;
            border: none;
            color: #64748b;
            cursor: pointer;
            padding: 4px;
            border-radius: 4px;
            transition: all 0.2s;
        }

        .action-btn:hover {
            color: #f8fafc;
            background-color: #475569;
        }

        ::-webkit-scrollbar {
            width: 5px;
        }
        ::-webkit-scrollbar-thumb {
            background: #334155;
            border-radius: 10px;
        }
    `;

    static properties = {
        chats: { type: Array },
        activeId: { type: String }
    };

    onSelect(id) {
        this.dispatchEvent(new CustomEvent('select-chat', { detail: { id } }));
    }

    onRename(e, id, oldName) {
        e.stopPropagation();
        const newName = prompt('Rename chat:', oldName);
        if (newName !== null && newName.trim() !== '') {
            this.dispatchEvent(new CustomEvent('rename-chat', { 
                detail: { id, name: newName.trim() } 
            }));
        }
    }

    onDelete(e, id) {
        e.stopPropagation();
        if (confirm('Permanently delete this chat history?')) {
            this.dispatchEvent(new CustomEvent('delete-chat', { detail: { id } }));
        }
    }

    render() {
        return html`
            <div class="header">
                <span>Gemini Chat</span>
                <span style="font-size: 0.6rem; background: #334155; padding: 2px 6px; border-radius: 4px; color: #94a3b8;">v1.18</span>
            </div>
            
            <button class="new-chat-btn" @click="${() => this.dispatchEvent(new CustomEvent('new-chat'))}">
                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"></path></svg>
                New Chat
            </button>

            <div class="chat-list">
                ${(this.chats || []).map(chat => html`
                    <div class="chat-item ${this.activeId === chat.id ? 'active' : ''}" 
                         @click="${() => this.onSelect(chat.id)}">
                        <span class="chat-name">${chat.name}</span>
                        <div class="actions">
                            <button class="action-btn" title="Rename" @click="${(e) => this.onRename(e, chat.id, chat.name)}">
                                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                            </button>
                            <button class="action-btn" title="Delete" @click="${(e) => this.onDelete(e, chat.id)}">
                                <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                        </div>
                    </div>
                `)}
            </div>
        `;
    }
}

customElements.define('chat-sidebar', ChatSidebar);