import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Compass,
  ExternalLink,
  GitBranch,
  KeyRound,
  Layers,
  Lock,
  LockOpen,
  Search,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import rawArchive from './data/archive2026.json';
import { askArchiveCurator, synthesizeArchivePattern } from './lib/geminiClient';
import type { ArchiveData, AskResult, CuratorResponse, DomainCategory, SynthesizeResult } from './types';

const archive = rawArchive as ArchiveData;

const DOMAINS: DomainCategory[] = [
  'All',
  'Healthcare & Civic AI',
  'Systems, Security & DevTools',
  'Games, 3D & XR',
  'Open Source & Creative'
];

const SUGGESTED_QUESTIONS = [
  'What was your biggest failure in 2026 and what changed after it?',
  'How did PainFree evolve across four 2026 hackathons?',
  'What links your Godot RPG, XR prototypes, and patent filings?',
  'Which 2026 project had the toughest real-world verification test?'
];

const MONTH_LABELS: Record<string, string> = {
  '2026-09': 'September 2026 · Foundations & Patents',
  '2026-10': 'October 2026 · Open Source & Healthcare Sprint',
  '2026-11': 'November 2026 · Global Hackathons & Hard-Won Guardrails',
  '2026-12': 'December 2026 · Tooling, Film & Cardbound V3.0'
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'ask' | 'synthesize'>('ask');
  const [question, setQuestion] = useState(SUGGESTED_QUESTIONS[0]);
  const [byokOpen, setByokOpen] = useState(false);
  const [byokKey, setByokKey] = useState('');

  const [askLoading, setAskLoading] = useState(false);
  const [askRes, setAskRes] = useState<CuratorResponse<AskResult> | null>(null);

  const [selectedIds, setSelectedIds] = useState<string[]>([
    'painfree-hybrid-ai',
    'qnx-safepulse-lab',
    'cardbound-godot-v3'
  ]);
  const [synthLoading, setSynthLoading] = useState(false);
  const [synthRes, setSynthRes] = useState<CuratorResponse<SynthesizeResult> | null>(null);

  const [domain, setDomain] = useState<DomainCategory>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [capsuleOpen, setCapsuleOpen] = useState(false);

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return archive.entries.filter((entry) => {
      const domainOk = domain === 'All' || entry.domain === domain;
      if (!domainOk) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.tagline.toLowerCase().includes(q) ||
        entry.metrics.toLowerCase().includes(q) ||
        entry.stack.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [domain, searchTerm]);

  const groupedByMonth = useMemo(() => {
    const map = new Map<string, typeof filteredEntries>();
    for (const entry of filteredEntries) {
      const list = map.get(entry.month) || [];
      list.push(entry);
      map.set(entry.month, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredEntries]);

  const maxLangCount = Math.max(...archive.meta.languages.map((l) => l.count));

  async function handleAsk(customQuestion?: string) {
    const targetQ = (customQuestion ?? question).trim();
    if (!targetQ) return;
    if (customQuestion) setQuestion(customQuestion);
    setAskLoading(true);
    const res = await askArchiveCurator(targetQ, archive, byokKey);
    setAskRes(res);
    setAskLoading(false);
  }

  async function handleSynthesize() {
    if (selectedIds.length < 2) return;
    setSynthLoading(true);
    const res = await synthesizeArchivePattern(selectedIds, archive, byokKey);
    setSynthRes(res);
    setSynthLoading(false);
  }

  function toggleCompare(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function jumpToEntry(id: string) {
    setDomain('All');
    setSearchTerm('');
    setHighlightedId(id);
    requestAnimationFrame(() => {
      const el = document.getElementById(`entry-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    window.setTimeout(() => setHighlightedId((cur) => (cur === id ? null : cur)), 3200);
  }

  return (
    <div className="page-shell">
      <header className="masthead">
        <div className="masthead-top">
          <span className="mono-tag">ARCHIVE NO. 2026 · DEV NEW YEAR CHALLENGE</span>
          <div className="masthead-links">
            <a href={archive.meta.githubProfileUrl} target="_blank" rel="noreferrer">
              GitHub / {archive.meta.githubHandle} <ArrowUpRight size={14} />
            </a>
            <a href={archive.meta.websiteUrl} target="_blank" rel="noreferrer">
              Synapse Creative <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        <div className="masthead-main">
          <div>
            <h1>
              The 2026 Solo Builder <em>Archive</em>
            </h1>
            <p className="lead">
              A verified, interactive catalog of 28 public repositories, 12+ global hackathons, a
              standalone Godot RPG, and the deterministic AI guardrails forged along the way —
              interrogated live with Google Gemini.
            </p>
          </div>
          <div className="masthead-actions">
            <a href="#curator" className="btn-primary">
              <Sparkles size={16} /> Interrogate with Gemini
            </a>
            <a href="#timeline" className="btn-secondary">
              <Compass size={16} /> Browse {archive.entries.length} Milestones
            </a>
          </div>
        </div>

        <dl className="stats-band" aria-label="Verified 2026 Metrics">
          <div>
            <dt>Public Repos</dt>
            <dd>{archive.meta.stats.publicRepos}</dd>
          </div>
          <div>
            <dt>Hackathons Shipped</dt>
            <dd>{archive.meta.stats.hackathonsShipped}+</dd>
          </div>
          <div>
            <dt>EN/KO Agent Skills</dt>
            <dd>{archive.meta.stats.bilingualSkills}</dd>
          </div>
          <div>
            <dt>Godot Tests Passed</dt>
            <dd>{archive.meta.stats.godotAutomatedTestsPassed.toLocaleString()}</dd>
          </div>
          <div>
            <dt>Patent-Pending Filings</dt>
            <dd>{archive.meta.stats.patentPendingFilings}</dd>
          </div>
        </dl>
      </header>

      <main>
        {/* GEMINI ARCHIVE CURATOR */}
        <section id="curator" className="curator-section">
          <div className="section-head">
            <div>
              <span className="mono-tag accent-blue">BEST USE OF GOOGLE AI · GEMINI 3.8 FLASH</span>
              <h2>Gemini Archive Curator</h2>
            </div>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setByokOpen((v) => !v)}
              aria-expanded={byokOpen}
            >
              <KeyRound size={14} /> {byokKey ? 'Session Key Active' : 'Optional BYOK Key'}
            </button>
          </div>

          {byokOpen && (
            <div className="byok-drawer">
              <label htmlFor="byok-input" className="mono-tag">
                GEMINI API KEY (HELD IN REACT MEMORY ONLY — NEVER STORED)
              </label>
              <div className="byok-row">
                <input
                  id="byok-input"
                  type="password"
                  placeholder="AIza... (leave blank to use Cloudflare Pages /api/gemini or snapshot fallback)"
                  value={byokKey}
                  onChange={(e) => setByokKey(e.target.value)}
                />
                {byokKey && (
                  <button type="button" className="btn-secondary" onClick={() => setByokKey('')}>
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="curator-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ask'}
              className={activeTab === 'ask' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('ask')}
            >
              <Sparkles size={15} /> Ask My 2026 (Grounded Q&amp;A)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'synthesize'}
              className={activeTab === 'synthesize' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('synthesize')}
            >
              <Layers size={15} /> 2026 → 2027 Pattern Synthesizer ({selectedIds.length}/3)
            </button>
          </div>

          {activeTab === 'ask' ? (
            <div className="curator-body">
              <div className="chip-row">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="prompt-chip"
                    onClick={() => handleAsk(q)}
                    disabled={askLoading}
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form
                className="ask-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAsk();
                }}
              >
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask anything grounded in Lainholic's 2026 archive..."
                  aria-label="Ask the 2026 Archive"
                />
                <button type="submit" className="btn-primary" disabled={askLoading}>
                  {askLoading ? 'Querying Gemini...' : 'Ask Curator'}
                </button>
              </form>

              {askRes && (
                <div className="curator-output">
                  <div className="output-meta">
                    <span
                      className={
                        askRes.source === 'verified-snapshot' ? 'status-pill snapshot' : 'status-pill live'
                      }
                    >
                      {askRes.source === 'verified-snapshot'
                        ? 'VERIFIED SNAPSHOT · Grounded Local Fallback'
                        : `LIVE GEMINI · ${askRes.model}`}
                    </span>
                    {askRes.note && <span className="output-note">{askRes.note}</span>}
                  </div>

                  <p className="output-answer">{askRes.result.answer}</p>

                  {askRes.result.takeaway && (
                    <p className="output-takeaway">
                      <strong>Engineering Takeaway:</strong> {askRes.result.takeaway}
                    </p>
                  )}

                  {askRes.result.citedIds.length > 0 && (
                    <div className="citation-row">
                      <span className="mono-tag">GROUNDED SOURCES:</span>
                      {askRes.result.citedIds.map((cid) => {
                        const match = archive.entries.find((e) => e.id === cid);
                        return (
                          <button
                            key={cid}
                            type="button"
                            className="citation-btn"
                            onClick={() => jumpToEntry(cid)}
                          >
                            {match ? match.title : cid} ↓
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="curator-body">
              <p className="synth-help">
                Pick 2 to 3 projects from the timeline below (using <code>+ Compare</code>) or use the
                pre-selected trio, then ask Gemini to synthesize the hidden architectural pattern and a
                concrete 2027 blueprint.
              </p>

              <div className="selected-strip">
                {selectedIds.map((id) => {
                  const entry = archive.entries.find((e) => e.id === id);
                  if (!entry) return null;
                  return (
                    <span key={id} className="selected-chip">
                      {entry.title}
                      <button
                        type="button"
                        onClick={() => toggleCompare(id)}
                        aria-label={`Remove ${entry.title}`}
                      >
                        ×
                      </button>
                    </span>
                  );
                })}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleSynthesize}
                  disabled={synthLoading || selectedIds.length < 2}
                >
                  {synthLoading ? 'Synthesizing...' : 'Synthesize 2027 Blueprint'}
                </button>
              </div>

              {synthRes && (
                <div className="curator-output">
                  <div className="output-meta">
                    <span
                      className={
                        synthRes.source === 'verified-snapshot' ? 'status-pill snapshot' : 'status-pill live'
                      }
                    >
                      {synthRes.source === 'verified-snapshot'
                        ? 'VERIFIED SNAPSHOT · Grounded Local Fallback'
                        : `LIVE GEMINI · ${synthRes.model}`}
                    </span>
                    {synthRes.note && <span className="output-note">{synthRes.note}</span>}
                  </div>
                  <div className="synth-grid">
                    <article>
                      <span className="mono-tag">SHARED ARCHITECTURAL PATTERN</span>
                      <p>{synthRes.result.sharedPattern}</p>
                    </article>
                    <article>
                      <span className="mono-tag accent-red">2026 RISK TO AVOID</span>
                      <p>{synthRes.result.riskToAvoid}</p>
                    </article>
                    <article>
                      <span className="mono-tag accent-blue">2027 NEXT BUILD BLUEPRINT</span>
                      <p>{synthRes.result.next2027Build}</p>
                    </article>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* TURNING POINTS */}
        <section className="turning-section">
          <div className="section-head">
            <div>
              <span className="mono-tag accent-red">HARD-WON ENGINEERING DISCIPLINE</span>
              <h2>Three Turning Points That Rewired How I Ship</h2>
            </div>
          </div>
          <div className="turning-grid">
            {archive.turningPoints.map((tp) => (
              <article key={tp.id} className="turning-card">
                <div className="turning-date">
                  <ShieldAlert size={15} /> {tp.date}
                </div>
                <h3>{tp.title}</h3>
                <p>{tp.summary}</p>
              </article>
            ))}
          </div>
        </section>

        {/* TIMELINE */}
        <section id="timeline" className="timeline-section">
          <div className="section-head">
            <div>
              <span className="mono-tag">CHRONOLOGICAL RECORD · SEP — DEC 2026</span>
              <h2>Verified 2026 Milestones ({filteredEntries.length})</h2>
            </div>
            <div className="search-box">
              <Search size={15} />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter by stack, project, or metric..."
                aria-label="Filter archive entries"
              />
            </div>
          </div>

          <div className="domain-bar" role="group" aria-label="Domain filter">
            {DOMAINS.map((d) => (
              <button
                key={d}
                type="button"
                className={domain === d ? 'filter-btn active' : 'filter-btn'}
                onClick={() => setDomain(d)}
              >
                {d}
              </button>
            ))}
          </div>

          {groupedByMonth.map(([monthKey, items]) => (
            <div key={monthKey} className="month-group">
              <h3 className="month-heading">{MONTH_LABELS[monthKey] || monthKey}</h3>
              <div className="entry-grid">
                {items.map((entry) => {
                  const isSelected = selectedIds.includes(entry.id);
                  const isHighlighted = highlightedId === entry.id;
                  return (
                    <article
                      key={entry.id}
                      id={`entry-${entry.id}`}
                      className={`entry-card${isHighlighted ? ' highlighted' : ''}`}
                    >
                      <div className="entry-top">
                        <span className="mono-tag">
                          {entry.date} · {entry.type}
                        </span>
                        <button
                          type="button"
                          className={isSelected ? 'compare-btn active' : 'compare-btn'}
                          onClick={() => toggleCompare(entry.id)}
                        >
                          {isSelected ? (
                            <>
                              <Check size={13} /> In Synthesizer
                            </>
                          ) : (
                            '+ Compare'
                          )}
                        </button>
                      </div>

                      <h4>{entry.title}</h4>
                      <p className="entry-tagline">{entry.tagline}</p>

                      <div className="entry-metrics">
                        <strong>Verified:</strong> {entry.metrics}
                      </div>

                      <p className="entry-lesson">
                        <em>Lesson:</em> {entry.lesson}
                      </p>

                      <div className="entry-footer">
                        <div className="stack-list">
                          {entry.stack.map((tech) => (
                            <span key={tech} className="stack-tag">
                              {tech}
                            </span>
                          ))}
                        </div>
                        <div className="entry-links">
                          {entry.repoUrl && (
                            <a href={entry.repoUrl} target="_blank" rel="noreferrer">
                              <GitBranch size={13} /> Repo
                            </a>
                          )}
                          {entry.liveUrl && (
                            <a href={entry.liveUrl} target="_blank" rel="noreferrer">
                              <ExternalLink size={13} /> Demo
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* LANGUAGE BREAKDOWN & TIME CAPSULE */}
        <section className="closing-grid">
          <div className="panel-card">
            <span className="mono-tag">GITHUB PUBLIC SNAPSHOT ({archive.meta.snapshotDate})</span>
            <h3>28 Public Repositories by Primary Language</h3>
            <div className="lang-bars">
              {archive.meta.languages.map((lang) => (
                <div key={lang.name} className="lang-row">
                  <div className="lang-label">
                    <span>{lang.name}</span>
                    <span className="mono-tag">{lang.count} repos</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.round((lang.count / maxLangCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card capsule-card">
            <span className="mono-tag accent-red">
              TIME CAPSULE · SEALED {archive.timeCapsule2027.sealedDate}
            </span>
            <h3>Note to Myself on {archive.timeCapsule2027.openDate}</h3>
            {capsuleOpen ? (
              <div className="capsule-letter">
                <p>“{archive.timeCapsule2027.letter}”</p>
                <button type="button" className="btn-secondary" onClick={() => setCapsuleOpen(false)}>
                  <Lock size={14} /> Re-seal Capsule
                </button>
              </div>
            ) : (
              <div className="capsule-sealed">
                <p>
                  Sealed at the end of 2026 to mark the pivot from solo hackathon breadth to lasting
                  2027 flagship releases.
                </p>
                <button type="button" className="btn-primary" onClick={() => setCapsuleOpen(true)}>
                  <LockOpen size={14} /> Break Seal &amp; Read Letter
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          Built by <strong>{archive.meta.owner}</strong> for the{' '}
          <a href="https://dev.to/challenges/new-year-2026-12-30" target="_blank" rel="noreferrer">
            DEV New Year Challenge
          </a>{' '}
          (Best use of Google AI · Gemini 3.8 Flash).
        </p>
        <p className="mono-tag">ZERO FABRICATED METRICS · ALL PUBLIC LINKS VERIFIED 2026-12-31</p>
      </footer>
    </div>
  );
}
