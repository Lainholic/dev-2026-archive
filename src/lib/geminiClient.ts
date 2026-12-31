import type { ArchiveData, AskResult, CuratorResponse, SynthesizeResult } from '../types';

const MODEL_ID = 'gemini-3.8-flash';

const SYSTEM_INSTRUCTION = `You are the Gemini Archive Curator for Lainholic's 2026 Solo Builder Archive.
Rules:
1. Answer strictly using ONLY the provided 2026 archive context. Never invent projects, numbers, dates, or URLs.
2. Be concise, concrete, and engineering-focused. Cite exact project IDs.
3. Return valid JSON only (no markdown code fences).
For mode="ask", return:
{"answer": "2-4 crisp sentences grounded in the archive.", "citedIds": ["id1", "id2"], "takeaway": "One-sentence engineering takeaway."}
For mode="synthesize", return:
{"sharedPattern": "Hidden architectural thread.", "riskToAvoid": "Concrete 2026 failure mode to avoid.", "next2027Build": "Concrete 2027 product/feature blueprint.", "citedIds": ["id1", "id2"]}`;

export function buildArchiveSummary(data: ArchiveData): string {
  const entriesText = data.entries
    .map(
      (e) =>
        `- [${e.id}] (${e.date}, ${e.domain}, ${e.type}) ${e.title}: ${e.tagline} | Metrics: ${e.metrics} | Lesson: ${e.lesson}`
    )
    .join('\n');

  const tpText = data.turningPoints
    .map((tp) => `- (${tp.date}) ${tp.title}: ${tp.summary}`)
    .join('\n');

  return `OWNER: ${data.meta.owner} (${data.meta.githubProfileUrl})
STATS: ${data.meta.stats.publicRepos} public repos, ${data.meta.stats.hackathonsShipped}+ hackathons, ${data.meta.stats.bilingualSkills} bilingual EN/KO skills, ${data.meta.stats.godotAutomatedTestsPassed} Godot tests passed, ${data.meta.stats.patentPendingFilings} patent-pending filings.
TURNING POINTS:\n${tpText}
ENTRIES:\n${entriesText}`;
}

function buildSnapshotAsk(question: string, data: ArchiveData): AskResult {
  const q = question.toLowerCase();

  if (q.includes('fail') || q.includes('mistake') || q.includes('leak') || q.includes('security') || q.includes('guardrail')) {
    return {
      answer:
        'The sharpest turning point in 2026 was the November 9 hardcoded API key incident ($48.44 unauthorized burn), followed by an adversarial audit on November 17 that exposed synthetic fallback numbers. Instead of moving on quietly, Lainholic built synapse-harness, enforced a 3-pillar Pre-Push Cleanliness Gate, and banned fabricated metrics with a Zero-Fake Gate across every subsequent hackathon.',
      citedIds: ['synapse-harness', 'qnx-safepulse-lab', 'painfree-caregraph'],
      takeaway: 'Verbal "looks clean" checks fail under pressure—deterministic pre-push and zero-fake scripts are non-negotiable.'
    };
  }

  if (q.includes('painfree') || q.includes('health') || q.includes('medical') || q.includes('hybrid')) {
    return {
      answer:
        'PainFree evolved across four distinct 2026 hackathons: starting with receipt OCR and causal billing inquiry (PainFree Snap-Agent, Oct 26), adding PayPal Orders v2 / Pay in 4 family checkout (CareFree, Oct 29), moving to offline-first Chrome Gemini Nano + Cloud Gemini inference (PainFree Hybrid, Nov 23, 2,555ms offline with 0 external requests), and finishing with a zero-backend Relate WASM multi-hop health memory graph (PainFree CareGraph, Nov 28).',
      citedIds: ['painfree-nebius', 'carefree-paypal', 'painfree-hybrid-ai', 'painfree-caregraph'],
      takeaway: 'Iterating one domain problem across four architectures turned a prototype into a local-first, privacy-preserving healthcare stack.'
    };
  }

  if (q.includes('game') || q.includes('godot') || q.includes('cardbound') || q.includes('xr') || q.includes('patent')) {
    return {
      answer:
        'On the interactive side, Lainholic filed 2 patent-pending tactile interaction architectures in September 2026, shipped four spec-driven WebGL/CRT games for Kiroween in November, built SeatSafe AR for Snap SPECS, and closed the year on December 30 by shipping Cardbound V3.0 as a standalone Godot 4.3 .NET executable with 72 cards, 22 monsters, and 2,582 passing automated tests.',
      citedIds: ['cardbound-godot-v3', 'synapse-patents', 'kiroween-suite', 'seatsafe-ar-specs'],
      takeaway: 'Deterministic state machines and automated 300-run bot simulations bridge the gap between rapid prototypes and shippable interactive software.'
    };
  }

  const matched = data.entries.filter(
    (e) =>
      e.title.toLowerCase().includes(q) ||
      e.tagline.toLowerCase().includes(q) ||
      e.stack.some((s) => s.toLowerCase().includes(q)) ||
      e.domain.toLowerCase().includes(q)
  );

  if (matched.length > 0) {
    const top = matched.slice(0, 3);
    return {
      answer: `Found ${matched.length} matching 2026 archive entries. Highlights include ${top
        .map((m) => `${m.title} (${m.date}: ${m.metrics})`)
        .join('; ')}. Each entry reflects the core 2026 theme of combining fast AI prototyping with deterministic verification gates.`,
      citedIds: top.map((m) => m.id),
      takeaway: top[0].lesson
    };
  }

  return {
    answer:
      'Across September to December 2026, Lainholic shipped 28 public GitHub repositories, 12+ hackathon entries (spanning healthcare AI, QNX automotive C, Atlassian Forge, and Snap AR), 53 bilingual EN/KO agent skills in ai-skill-navigator, and a standalone Godot 4.3 .NET RPG (Cardbound V3.0, 2,582 tests passing).',
    citedIds: ['ai-skill-navigator', 'painfree-hybrid-ai', 'qnx-safepulse-lab', 'cardbound-godot-v3'],
    takeaway: '2026 proved breadth at solo speed; 2027 focuses that verified discipline into flagship products.'
  };
}

function buildSnapshotSynthesize(selectedIds: string[], data: ArchiveData): SynthesizeResult {
  const picked = data.entries.filter((e) => selectedIds.includes(e.id));
  const names = picked.map((p) => p.title).join(' + ');
  const domains = Array.from(new Set(picked.map((p) => p.domain))).join(' & ');

  return {
    sharedPattern: `Combining ${names} reveals a recurring architectural signature across ${domains}: deterministic local engines (FSM, WASM, DRC, or automated test suites) handling safety and state, paired with AI models focused strictly on synthesis and human clarity.`,
    riskToAvoid:
      'Shipping fast across multiple domains risks leaking secrets or relying on unverified fallback metrics (the Nov 9 and Nov 17 turning points). Keep every boundary enforced by automated pre-push and Zero-Fake gates.',
    next2027Build: `Merge the core strengths of ${picked[0]?.title ?? 'your 2026 builds'} and ${picked[1]?.title ?? 'your verification tools'} into a single public-facing 2027 flagship with offline-first local state, grounded Gemini reasoning, and a public verification badge.`,
    citedIds: picked.map((p) => p.id)
  };
}

async function callByokGemini<T>(
  apiKey: string,
  mode: 'ask' | 'synthesize',
  archiveSummary: string,
  payload: { question?: string; selectedIds?: string[] }
): Promise<T> {
  const { GoogleGenAI } = await import('@google/genai');
  const client = new GoogleGenAI({ apiKey });
  const prompt =
    mode === 'ask'
      ? `ARCHIVE CONTEXT:\n${archiveSummary}\n\nVISITOR QUESTION:\n${(payload.question || '').slice(0, 400)}`
      : `ARCHIVE CONTEXT:\n${archiveSummary}\n\nSELECTED PROJECT IDS TO SYNTHESIZE:\n${(payload.selectedIds || []).slice(0, 4).join(', ')}`;

  const interaction = await client.interactions.create({
    model: MODEL_ID,
    system_instruction: SYSTEM_INSTRUCTION,
    input: prompt,
    store: false
  });

  const rawText = (interaction.output_text || '').trim();
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  return JSON.parse(cleaned) as T;
}

export async function askArchiveCurator(
  question: string,
  data: ArchiveData,
  byokKey?: string
): Promise<CuratorResponse<AskResult>> {
  const archiveSummary = buildArchiveSummary(data);

  if (byokKey && byokKey.trim().length > 10) {
    try {
      const result = await callByokGemini<AskResult>(byokKey.trim(), 'ask', archiveSummary, { question });
      return { source: 'live-byok', model: MODEL_ID, result };
    } catch (err) {
      return {
        source: 'verified-snapshot',
        model: 'local-grounded-fallback',
        result: buildSnapshotAsk(question, data),
        note: `BYOK call failed (${err instanceof Error ? err.message : 'unknown error'}). Showing verified snapshot.`
      };
    }
  }

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'ask', question: question.slice(0, 300) })
    });
    if (res.ok) {
      const json = (await res.json()) as { result: AskResult; model: string };
      return { source: 'live-proxy', model: json.model || MODEL_ID, result: json.result };
    }
  } catch {
    // Expected in local static preview without Pages Functions
  }

  return {
    source: 'verified-snapshot',
    model: 'local-grounded-fallback',
    result: buildSnapshotAsk(question, data),
    note: 'Server Gemini proxy is offline in static preview. Add your own Gemini API key (memory-only) or open the live Cloudflare Pages deployment for live gemini-3.8-flash inference.'
  };
}

export async function synthesizeArchivePattern(
  selectedIds: string[],
  data: ArchiveData,
  byokKey?: string
): Promise<CuratorResponse<SynthesizeResult>> {
  const archiveSummary = buildArchiveSummary(data);

  if (byokKey && byokKey.trim().length > 10) {
    try {
      const result = await callByokGemini<SynthesizeResult>(byokKey.trim(), 'synthesize', archiveSummary, {
        selectedIds
      });
      return { source: 'live-byok', model: MODEL_ID, result };
    } catch (err) {
      return {
        source: 'verified-snapshot',
        model: 'local-grounded-fallback',
        result: buildSnapshotSynthesize(selectedIds, data),
        note: `BYOK call failed (${err instanceof Error ? err.message : 'unknown error'}). Showing verified snapshot.`
      };
    }
  }

  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'synthesize', selectedIds: selectedIds.slice(0, 3) })
    });
    if (res.ok) {
      const json = (await res.json()) as { result: SynthesizeResult; model: string };
      return { source: 'live-proxy', model: json.model || MODEL_ID, result: json.result };
    }
  } catch {
    // Expected in local static preview without Pages Functions
  }

  return {
    source: 'verified-snapshot',
    model: 'local-grounded-fallback',
    result: buildSnapshotSynthesize(selectedIds, data),
    note: 'Server Gemini proxy is offline in static preview. Add your own Gemini API key (memory-only) or open the live Cloudflare Pages deployment for live gemini-3.8-flash inference.'
  };
}
