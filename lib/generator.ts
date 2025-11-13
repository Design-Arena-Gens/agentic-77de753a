type Input = {
  topic: string;
  audience: string;
  tone: string;
  durationSeconds: number;
  language: string;
};

export type ShortsPlan = {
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

export function generateShortsContent(input: Input): ShortsPlan {
  const { topic, audience, tone, durationSeconds, language } = input;

  const segments = buildSegments(topic, durationSeconds);
  const captionsSrt = buildSrt(segments);

  const hook = segments[0]?.text ?? `Stop scrolling! ${topic}`;
  const titleOptions = [
    `${emoji('??')} ${shorten(topic, 48)}`,
    `Do THIS in ${Math.min(30, durationSeconds)}s: ${shorten(topic, 40)}`,
    `${emoji('?')} ${shorten(topic, 48)} (No fluff)`,
  ];

  const hashtags = dedupe([
    '#shorts', '#youtubeshorts', '#viral', '#trending',
    ...topicToTags(topic),
  ]).slice(0, 12);

  const description = `${hook}\n\n${joinHashtags(hashtags)}\n`;

  const timelineBeats = segments.map(s => ({ t: s.start, label: s.onScreenText || 'cut' }));

  const bgmPrompt = `${tone} background music, ${styleFromTopic(topic)}, 120-150 BPM, upbeat, loopable.`;
  const thumbnailConcept = `Bold text: \"${uppercaseWords(shorten(topic, 16))}\". High contrast, single subject, expressive face. Clean backdrop. Add ${emoji('??')} arrow to key element.`;

  const cta = `Follow for more on ${shorten(topic, 36)}! ${emoji('??')}`;

  return {
    hook,
    titleOptions,
    description,
    hashtags,
    scriptSegments: segments,
    captionsSrt,
    thumbnailConcept,
    bgmPrompt,
    cta,
    timelineBeats,
  };
}

function buildSegments(topic: string, duration: number) {
  const safeDuration = Math.max(10, Math.min(59, Math.round(duration)));
  const beat = Math.max(1.5, Math.min(3, safeDuration / 12)); // frequent cuts
  const segs: Array<{ start: number; end: number; text: string; onScreenText?: string; broll?: string; sfx?: string }> = [];

  let t = 0;
  // Hook
  const hookLen = clamp(2, 4, beat + 0.5);
  segs.push({
    start: t,
    end: round1(t + hookLen),
    text: `Wait ? you're doing ${topic.toLowerCase()} wrong. Here's the fix.`,
    onScreenText: 'HOOK',
    sfx: 'whoosh',
  });
  t = segs[segs.length - 1].end;

  // Proof/Tease
  segs.push({
    start: t,
    end: round1(t + beat),
    text: `This takes under ${Math.ceil(safeDuration / 2)} seconds and works for ${topicNiche(topic)}.`,
    onScreenText: 'TEASE',
    broll: 'fast cuts: results, dashboards, outcomes',
  });
  t = segs[segs.length - 1].end;

  // Steps (3 quick steps)
  const steps = 3;
  for (let i = 1; i <= steps; i++) {
    segs.push({
      start: t,
      end: round1(t + beat),
      text: `Step ${i}: ${stepForTopic(topic, i)}`,
      onScreenText: `STEP ${i}`,
      broll: `overlay: step ${i} graphic`,
      sfx: 'tap',
    });
    t = segs[segs.length - 1].end;
  }

  // Pitfall
  segs.push({
    start: t,
    end: round1(t + beat),
    text: `Avoid this: ${pitfallForTopic(topic)}.`,
    onScreenText: 'AVOID',
    sfx: 'record-scratch',
  });
  t = segs[segs.length - 1].end;

  // CTA
  const remaining = Math.max(1.5, safeDuration - t);
  segs.push({
    start: t,
    end: round1(t + remaining),
    text: `Save this and follow for more ${topicKeywords(topic)}.`,
    onScreenText: 'CTA',
    broll: 'pointing, subscribe animation',
  });

  // Normalize to exact duration
  const last = segs[segs.length - 1];
  last.end = round1(safeDuration);

  return segs;
}

function buildSrt(segments: Array<{ start: number; end: number; text: string }>) {
  return segments
    .map((s, i) => {
      return `${i + 1}\n${toTimestamp(s.start)} --> ${toTimestamp(s.end)}\n${s.text}\n`;
    })
    .join('\n');
}

function toTimestamp(sec: number) {
  const totalMs = Math.round(sec * 1000);
  const hh = Math.floor(totalMs / 3600000)
    .toString()
    .padStart(2, '0');
  const mm = Math.floor((totalMs % 3600000) / 60000)
    .toString()
    .padStart(2, '0');
  const ss = Math.floor((totalMs % 60000) / 1000)
    .toString()
    .padStart(2, '0');
  const ms = (totalMs % 1000).toString().padStart(3, '0');
  return `${hh}:${mm}:${ss},${ms}`;
}

function clamp(min: number, max: number, v: number) {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number) {
  return Math.round(v * 10) / 10;
}

function emoji(e: string) {
  return e;
}

function shorten(txt: string, n: number) {
  return txt.length <= n ? txt : txt.slice(0, n - 1) + '?';
}

function uppercaseWords(txt: string) {
  return txt.split(' ').map(w => (w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');
}

function topicToTags(topic: string): string[] {
  const base = topic.toLowerCase();
  const tags: string[] = [];
  if (base.includes('ai')) tags.push('#ai', '#chatgpt');
  if (base.includes('money') || base.includes('$') || base.includes('income')) tags.push('#money', '#sidehustle');
  if (base.includes('fitness') || base.includes('gym')) tags.push('#fitness', '#workout');
  if (base.includes('coding') || base.includes('developer')) tags.push('#coding', '#programming');
  return tags.length ? tags : ['#learn', '#tips'];
}

function joinHashtags(tags: string[]) {
  return tags.join(' ');
}

function dedupe<T>(arr: T[]) {
  return Array.from(new Set(arr));
}

function topicNiche(topic: string) {
  if (/ai|chatgpt/i.test(topic)) return 'AI beginners';
  if (/fit|gym|health/i.test(topic)) return 'busy people';
  if (/code|dev|program/i.test(topic)) return 'developers';
  return 'most people';
}

function stepForTopic(topic: string, i: number) {
  const base = topic.toLowerCase();
  const stepsAi = [
    'Pick one tool that saves time',
    'Use a proven prompt template',
    'Post results daily for 7 days',
  ];
  const stepsMoney = [
    'Choose a simple offer',
    'Find buyers with a quick post',
    'Deliver value in 24 hours',
  ];
  const stepsGeneric = [
    'Define the one goal',
    'Break it into tiny actions',
    'Track and adjust each day',
  ];
  if (/(ai|chatgpt)/.test(base)) return stepsAi[i - 1] || stepsAi[2];
  if (/(money|income|$)/.test(base)) return stepsMoney[i - 1] || stepsMoney[2];
  return stepsGeneric[i - 1] || stepsGeneric[2];
}

function pitfallForTopic(topic: string) {
  const base = topic.toLowerCase();
  if (/ai|chatgpt/.test(base)) return 'switching tools instead of systems';
  if (/money|income|$/.test(base)) return 'chasing trends instead of solving problems';
  return 'doing everything at once instead of one step daily';
}

function topicKeywords(topic: string) {
  return topic.toLowerCase().split(' ').slice(0, 6).join(' ');
}

function styleFromTopic(topic: string) {
  if (/calm|study|focus/i.test(topic)) return 'calm, lo-fi';
  if (/ai|hustle|money|growth/i.test(topic)) return 'upbeat, modern';
  return 'modern, minimal';
}
