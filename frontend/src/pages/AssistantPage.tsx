import { useState } from 'react'
import { apiPost } from '../api/client'
import { ApiError, type ChatMessage, type ChatResponse } from '../api/types'

const INITIAL_QUICK_REPLIES = ['Find egg suppliers', 'Track my delivery', 'Best flour deals']

export function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', text: "Hi! I'm the SAHARA assistant. Ask me about suppliers, orders, restocking, or prices." },
  ])
  const [quickReplies, setQuickReplies] = useState<string[]>(INITIAL_QUICK_REPLIES)
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || sending) return

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }])
    setInput('')
    setSending(true)
    setError(null)

    try {
      const response = await apiPost<ChatResponse>('/ops/assistant/chat', { message: trimmed })
      setMessages((prev) => [...prev, { role: 'assistant', text: response.reply }])
      setQuickReplies(response.quick_replies)
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : 'Could not reach the assistant.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="ops-section">
      <h2>AI Assistant</h2>

      <div className="chat-log">
        {messages.map((message, index) => (
          <div key={index} className={`chat-bubble chat-bubble-${message.role}`}>
            {message.text.split('\n').map((line, lineIndex) => (
              <p key={lineIndex}>{line}</p>
            ))}
          </div>
        ))}
        {sending && <div className="chat-bubble chat-bubble-assistant chat-bubble-typing">…</div>}
      </div>

      {error && <p className="state-error">{error}</p>}

      <div className="chat-quick-replies">
        {quickReplies.map((reply) => (
          <button key={reply} type="button" disabled={sending} onClick={() => send(reply)}>
            {reply}
          </button>
        ))}
      </div>

      <form
        className="chat-input-row"
        onSubmit={(event) => {
          event.preventDefault()
          send(input)
        }}
      >
        <input
          type="text"
          value={input}
          disabled={sending}
          placeholder="Ask about suppliers, orders, prices…"
          onChange={(event) => setInput(event.target.value)}
        />
        <button type="submit" disabled={sending || !input.trim()}>
          Send
        </button>
      </form>
    </section>
  )
}
