import { useEffect, useRef, useState } from 'react'
import type { MsmeProfile, ScoreResult, CreditDecision } from '@/data/types'
import { analystAnswer, creditMemo, SUGGESTED_QUESTIONS } from '@/lib/analyst'
import { speak, stopSpeaking, speechSupported } from '@/lib/speech'
import { Card, ScreenHeader, Chip } from '@/components/ui'
import { cn } from '@/components/ui'
import { STATUS } from '@/lib/theme'
import { Bot, Send, Volume2, VolumeX, User, Sparkles } from 'lucide-react'

interface Msg { role: 'user' | 'bot'; text: string }

export default function AnalystScreen({
  profile, score, decision,
}: {
  profile: MsmeProfile
  score: ScoreResult
  decision: CreditDecision
}) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [voice, setVoice] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    stopSpeaking()
    setMsgs([{ role: 'bot', text: creditMemo(profile, score, decision) }])
  }, [profile.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [msgs])

  function send(q: string) {
    const question = q.trim()
    if (!question) return
    const answer = analystAnswer(question, profile, score, decision)
    setMsgs((m) => [...m, { role: 'user', text: question }, { role: 'bot', text: answer }])
    setInput('')
    if (voice) speak(answer)
  }

  return (
    <div>
      <ScreenHeader
        title="AI Credit Analyst"
        subtitle="Ask about the score in plain language - answers are grounded in the computed data (no hallucination)"
        right={
          speechSupported() && (
            <button
              onClick={() => { setVoice((v) => !v); if (voice) stopSpeaking() }}
              className={cn('inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                voice ? 'border-brand-400/50 bg-brand-500/20 text-brand-200' : 'border-white/12 text-slate-400 hover:text-slate-200')}
            >
              {voice ? <Volume2 size={14} /> : <VolumeX size={14} />}
              Voice {voice ? 'on' : 'off'}
            </button>
          )
        }
      />

      <Card pad={false} className="overflow-hidden">
        <div ref={scroller} className="h-[52vh] space-y-4 overflow-y-auto p-5">
          {msgs.map((m, i) => (
            <div key={i} className={cn('flex gap-3', m.role === 'user' && 'flex-row-reverse')}>
              <div
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
                style={{ background: m.role === 'bot' ? 'rgba(91,141,239,0.2)' : 'rgba(255,255,255,0.06)' }}
              >
                {m.role === 'bot' ? <Bot size={16} className="text-brand-300" /> : <User size={15} className="text-slate-300" />}
              </div>
              <div
                className={cn(
                  'max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed',
                  m.role === 'bot' ? 'bg-white/[0.04] text-slate-200' : 'bg-brand-500/20 text-white',
                )}
              >
                {m.text}
                {m.role === 'bot' && speechSupported() && (
                  <button onClick={() => speak(m.text)} className="ml-2 align-middle text-slate-500 hover:text-brand-300">
                    <Volume2 size={13} className="inline" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/8 p-4">
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button key={q} onClick={() => send(q)}>
                <Chip color={STATUS.neutral} icon={<Sparkles size={11} />}>{q}</Chip>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send(input)}
              placeholder={`Ask about ${profile.name}…`}
              className="flex-1 rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:border-brand-400/50 focus:outline-none"
            />
            <button
              onClick={() => send(input)}
              className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500 text-white hover:bg-brand-400"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}
