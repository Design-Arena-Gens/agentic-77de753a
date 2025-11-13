"use client";

import { useState } from 'react';
import { ResultView } from '../components/ResultView';

type GenerateResponse = {
  hook: string;
  titleOptions: string[];
  description: string;
  hashtags: string[];
  scriptSegments: Array<{ start: number; end: number; text: string; onScreenText?: string; broll?: string; sfx?: string }>;
  captionsSrt: string;
  thumbnailConcept: string;
  bgmPrompt: string;
  cta: string;
  timelineBeats: Array<{ t: number; label: string }>;
};

export default function Page() {
  const [topic, setTopic] = useState('Make $100/day with AI');
  const [audience, setAudience] = useState('Beginners');
  const [tone, setTone] = useState('Energetic, punchy, high-retention');
  const [duration, setDuration] = useState(28);
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponse | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, audience, tone, durationSeconds: Number(duration), language }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || 'Request failed');
      }
      const data = (await res.json()) as GenerateResponse;
      setResult(data);
    } catch (err: any) {
      setError(err?.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Generate a viral YouTube Short</h2>
        <form onSubmit={onSubmit} className="form">
          <label>
            <span>Topic / Idea</span>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g., Passive income myths" required />
          </label>
          <div className="row">
            <label>
              <span>Audience</span>
              <input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="e.g., Students, creators, developers" />
            </label>
            <label>
              <span>Duration (seconds)</span>
              <input type="number" min={10} max={59} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
            </label>
          </div>
          <label>
            <span>Tone / Style</span>
            <input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="e.g., Educational, humorous, intense" />
          </label>
          <div className="row">
            <label>
              <span>Language</span>
              <input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="e.g., English, Spanish" />
            </label>
          </div>
          <button className="primary" type="submit" disabled={loading}>{loading ? 'Generating?' : 'Generate'}</button>
          {error && <p className="error">{error}</p>}
        </form>
      </section>

      {result && (
        <section className="card">
          <ResultView result={result} />
        </section>
      )}
    </div>
  );
}
