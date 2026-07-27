// Backend TTS API call
export async function synthesizeSpeech(text: string, speaker?: string): Promise<string | null> {
  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, speaker }),
    });

    if (!response.ok) {
      console.error('TTS API error:', response.statusText);
      return null;
    }

    const data = await response.json() as { audioUri: string; audioSize: number };
    return data.audioUri || null;
  } catch (error) {
    console.error('TTS fetch error:', error);
    return null;
  }
}

// Play audio from URL
export async function playAudio(audioUri: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(audioUri);
    audio.onended = () => resolve();
    audio.onerror = () => reject(new Error('Audio playback failed'));
    audio.play().catch(reject);
  });
}

// High-quality TTS: synthesize + play
export async function speakSentence(text: string): Promise<void> {
  const audioUri = await synthesizeSpeech(text);
  if (audioUri) {
    await playAudio(audioUri);
  } else {
    // Fallback to Web Speech API
    await speakFallback(text);
  }
}

// High-quality TTS for single word
export async function speakWord(word: string): Promise<void> {
  const audioUri = await synthesizeSpeech(word);
  if (audioUri) {
    await playAudio(audioUri);
  } else {
    await speakFallback(word, 'en-US', 0.8);
  }
}

// Fallback: Web Speech API
function speakFallback(text: string, lang: string = 'en-US', rate: number = 0.9): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('Speech synthesis not supported'));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith('en') && v.localService);
    if (englishVoice) utterance.voice = englishVoice;
    utterance.onend = () => resolve();
    utterance.onerror = () => reject(new Error('Speech error'));
    window.speechSynthesis.speak(utterance);
  });
}

// ASR: Record audio and recognize
export async function recognizeSpeech(): Promise<string | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
    const chunks: Blob[] = [];

    return new Promise<string | null>((resolve) => {
      mediaRecorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });

        // Convert to base64
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          try {
            const response = await fetch('/api/asr', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ base64Data: base64 }),
            });
            if (!response.ok) {
              resolve(null);
              return;
            }
            const data = await response.json() as { text: string };
            resolve(data.text || null);
          } catch {
            resolve(null);
          }
        };
        reader.readAsDataURL(blob);
      };

      // Record for max 10 seconds or until silence
      mediaRecorder.start();
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      }, 10000);

      // Auto-stop on silence (simple heuristic)
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      let silenceStart = 0;
      const checkSilence = () => {
        if (mediaRecorder.state !== 'recording') {
          audioContext.close();
          return;
        }
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        if (avg < 5) {
          if (silenceStart === 0) silenceStart = Date.now();
          else if (Date.now() - silenceStart > 1500) {
            mediaRecorder.stop();
            audioContext.close();
            return;
          }
        } else {
          silenceStart = 0;
        }
        requestAnimationFrame(checkSilence);
      };
      checkSilence();
    });
  } catch (error) {
    console.error('Speech recognition error:', error);
    return null;
  }
}

// Sound effects
export function playCorrectSound(): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
    osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
  } catch { /* Audio not supported */ }
}

export function playWrongSound(): void {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.setValueAtTime(150, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch { /* Audio not supported */ }
}

export function playComboSound(combo: number): void {
  try {
    const ctx = new AudioContext();
    const baseFreq = 400 + Math.min(combo, 20) * 30;
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(baseFreq + i * 100, ctx.currentTime + i * 0.08);
      gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.08 + 0.15);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.15);
    }
  } catch { /* Audio not supported */ }
}
