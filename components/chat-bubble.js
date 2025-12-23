import { LitElement, html, css } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { marked } from 'marked';

export class ChatBubble extends LitElement {
    static styles = css`
        :host {
            display: flex;
            width: 100%;
            animation: fadeIn 0.3s ease-out;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .bubble {
            max-width: 85%;
            padding: 14px 18px;
            border-radius: 16px;
            line-height: 1.6;
            font-size: 0.95rem;
            position: relative;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }

        .user {
            margin-left: auto;
            background-color: #3b82f6;
            color: white;
            border-bottom-right-radius: 4px;
        }

        .model {
            margin-right: auto;
            background-color: #f1f5f9;
            color: #1e293b;
            border-bottom-left-radius: 4px;
        }

        .markdown-content {
            overflow-x: auto;
        }

        .markdown-content p:first-child { margin-top: 0; }
        .markdown-content p:last-child { margin-bottom: 0; }

        /* Table styles for Model responses */
        table {
            border-collapse: collapse;
            width: 100%;
            margin: 16px 0;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 1px 2px rgba(0,0,0,0.1);
            font-size: 0.85rem;
        }

        th, td {
            border: 1px solid #e2e8f0;
            padding: 10px 14px;
            text-align: left;
        }

        th {
            background: #f8fafc;
            font-weight: 600;
            color: #475569;
        }

        code {
            background: rgba(0,0,0,0.05);
            padding: 2px 5px;
            border-radius: 4px;
            font-family: 'Fira Code', monospace;
            font-size: 0.85em;
        }

        .model pre {
            background: #1e293b;
            color: #e2e8f0;
            padding: 16px;
            border-radius: 12px;
            overflow-x: auto;
            margin: 12px 0;
        }

        pre code {
            background: transparent;
            padding: 0;
            color: inherit;
        }

        .typing-dots {
            display: flex;
            gap: 5px;
            padding: 8px 4px;
        }

        .dot {
            width: 7px;
            height: 7px;
            background: #cbd5e1;
            border-radius: 50%;
            animation: bounce 1.4s infinite ease-in-out both;
        }

        .dot:nth-child(1) { animation-delay: -0.32s; }
        .dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes bounce {
            0%, 80%, 100% { transform: scale(0); }
            40% { transform: scale(1.0); }
        }

        .user a { color: #fff; text-decoration: underline; }
        .model a { color: #3b82f6; text-decoration: none; }
        .model a:hover { text-decoration: underline; }
    `;

    static properties = {
        role: { type: String },
        text: { type: String },
        isTyping: { type: Boolean }
    };

    render() {
        const isUser = this.role === 'user';
        
        // Parse markdown for model responses
        // Users get plain text with line breaks preserved
        const htmlContent = isUser 
            ? this.text.replace(/\n/g, '<br>')
            : marked.parse(this.text || '');

        return html`
            <div class="bubble ${isUser ? 'user' : 'model'}">
                ${this.isTyping ? html`
                    <div class="typing-dots">
                        <div class="dot"></div>
                        <div class="dot"></div>
                        <div class="dot"></div>
                    </div>
                ` : html`
                    <div class="markdown-content">
                        ${unsafeHTML(htmlContent)}
                    </div>
                `}
            </div>
        `;
    }
}

customElements.define('chat-bubble', ChatBubble);