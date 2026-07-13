// Thin wrapper over the browser SpeechSynthesis API - fully offline, no keys.
// Prefers an en-IN voice for vernacular resonance where the OS provides one.

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /hi[-_]IN/i.test(v.lang)) ||
    voices.find((v) => /en[-_]GB/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang))
  )
}

export function speak(text: string, onEnd?: () => void): void {
  if (!speechSupported()) {
    onEnd?.()
    return
  }
  const synth = window.speechSynthesis
  synth.cancel()
  // Strip bullet glyphs / markdown for cleaner speech
  const clean = text.replace(/[•*#`]/g, '').replace(/\n+/g, '. ').slice(0, 700)
  const u = new SpeechSynthesisUtterance(clean)
  const v = pickVoice()
  if (v) u.voice = v
  u.rate = 1.03
  u.pitch = 1
  u.onend = () => onEnd?.()
  synth.speak(u)
}

export function stopSpeaking(): void {
  if (speechSupported()) window.speechSynthesis.cancel()
}
