"use client";

import { useMemo } from 'react';

type Result = {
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

export function ResultView({ result }: { result: Result }) {
  const jsonBlob = useMemo(() => new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }), [result]);
  const txtBlob = useMemo(() => new Blob([plainText(result)], { type: 'text/plain' }), [result]);
  const srtBlob = useMemo(() => new Blob([result.captionsSrt], { type: 'text/plain' }), [result]);

  return (
    <div className="result">
      <div className="actions">
        <CopyButton label="Copy Hook" text={result.hook} />
        <CopyButton label="Copy Description" text={result.description} />
        <CopyButton label="Copy Hashtags" text={result.hashtags.join(' ')} />
        <a className="secondary" download="shorts-plan.json" href={URL.createObjectURL(jsonBlob)}>Download JSON</a>
        <a className="secondary" download="shorts-plan.txt" href={URL.createObjectURL(txtBlob)}>Download .txt</a>
        <a className="secondary" download="captions.srt" href={URL.createObjectURL(srtBlob)}>Download .srt</a>
      </div>

      <section>
        <h3>Hook</h3>
        <p className="mono">{result.hook}</p>
      </section>

      <section>
        <h3>Titles</h3>
        <ul>
          {result.titleOptions.map((t, i) => <li key={i} className="mono">{t}</li>)}
        </ul>
      </section>

      <section>
        <h3>Script & Shot List</h3>
        <div className="segments">
          {result.scriptSegments.map((s, i) => (
            <div key={i} className="segment">
              <div className="time">{formatTime(s.start)}?{formatTime(s.end)}</div>
              <div className="text">
                <div className="line">{s.text}</div>
                {s.onScreenText && <div className="hint">On-screen: {s.onScreenText}</div>}
                {s.broll && <div className="hint">B-roll: {s.broll}</div>}
                {s.sfx && <div className="hint">SFX: {s.sfx}</div>}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>Description</h3>
        <p className="mono">{result.description}</p>
        <p className="mono dim">{result.hashtags.join(' ')}</p>
      </section>

      <section className="grid2">
        <div>
          <h3>Thumbnail Concept</h3>
          <p className="mono">{result.thumbnailConcept}</p>
        </div>
        <div>
          <h3>Background Music Prompt</h3>
          <p className="mono">{result.bgmPrompt}</p>
        </div>
      </section>

      <section>
        <h3>CTA</h3>
        <p className="mono">{result.cta}</p>
      </section>

      <section>
        <h3>Beat Timeline</h3>
        <div className="beats">
          {result.timelineBeats.map((b, i) => (
            <span key={i} className="beat" title={b.label}>
              <span className="dot" />
              <span className="label">{b.label}</span>
              <span className="ts">{formatTime(b.t)}</span>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

function formatTime(t: number) {
  return `${t.toFixed(1)}s`;
}

function plainText(r: Result) {
  const segs = r.scriptSegments
    .map((s, i) => `${i + 1}. [${s.start.toFixed(1)}-${s.end.toFixed(1)}] ${s.text}` + (s.onScreenText ? `\n   On-screen: ${s.onScreenText}` : '') + (s.broll ? `\n   B-roll: ${s.broll}` : '') + (s.sfx ? `\n   SFX: ${s.sfx}` : ''))
    .join('\n');
  return `HOOK\n${r.hook}\n\nTITLES\n- ${r.titleOptions.join('\n- ')}\n\nSCRIPT\n${segs}\n\nDESCRIPTION\n${r.description}\n\nHASHTAGS\n${r.hashtags.join(' ')}\n\nTHUMBNAIL\n${r.thumbnailConcept}\n\nBGM PROMPT\n${r.bgmPrompt}\n\nCTA\n${r.cta}\n`;
}

function CopyButton({ label, text }: { label: string; text: string }) {
  return (
    <button
      type="button"
      className="secondary"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
      }}
    >
      {label}
    </button>
  );
}
