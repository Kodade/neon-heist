const notes = {
  step: [154], scan: [920], relay: [440, 330], pickup: [659, 988],
  alarm: [440, 880], captured: [294, 196, 98], extracted: [523, 659, 784, 1047],
}

let context: AudioContext | undefined
let output: GainNode | undefined

// Called only from a user gesture. Audio can be unavailable in private embeds.
export function sound(enabled: boolean) {
  output?.disconnect()
  output = undefined
  if (!enabled) return
  try {
    context ??= new AudioContext()
    void context.resume().catch(() => {})
    output = context.createGain()
    output.connect(context.destination)
  } catch {
    // Keep the visual cues and gameplay available.
  }
}

export function cue(name: keyof typeof notes) {
  if (!context || !output || context.state !== 'running') return
  const quiet = name === 'step' || name === 'scan'
  let start = context.currentTime
  for (const frequency of notes[name]) {
    const tone = context.createOscillator()
    const gain = context.createGain()
    const end = start + (quiet ? .045 : .14)
    tone.type = name === 'alarm' ? 'triangle' : 'sine'
    tone.frequency.value = frequency
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(quiet ? .035 : .1, start + .005)
    gain.gain.exponentialRampToValueAtTime(.0001, end)
    tone.connect(gain).connect(output)
    tone.start(start)
    tone.stop(end)
    start += .1
  }
}
