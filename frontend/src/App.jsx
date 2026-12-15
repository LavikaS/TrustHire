import { useEffect, useMemo, useState } from "react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";
const statuses = ["applied", "screening", "interview", "offer", "rejected", "withdrawn", "ghosted"];

function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [source, setSource] = useState("");
  const [verifyText, setVerifyText] = useState("");
  const [verification, setVerification] = useState(null);
  const [verifying, setVerifying] = useState(false);

  async function loadApplications() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API}/applications`);
      if (!response.ok) throw new Error("Could not load applications.");
      const body = await response.json();
      setApplications(body.data || []);
    } catch (err) {
      setError(`${err.message} Is the backend running?`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadApplications(); }, []);

  async function addApplication(event) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch(`${API}/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, role, source })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not save application.");
      setApplications(current => [body.data, ...current]);
      setCompany(""); setRole(""); setSource("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API}/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Update failed.");
      setApplications(current => current.map(item => item._id === id ? body.data : item));
    } catch (err) {
      setError(err.message);
    }
  }

  async function analyzeOpportunity(event) {
    event.preventDefault();
    setVerifying(true);
    setVerification(null);
    setError("");
    try {
      const response = await fetch(`${API}/verifications/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: verifyText, sourceType: "job_or_offer_text" })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Analysis failed.");
      setVerification(body.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  }

  const counts = useMemo(() => ({
    total: applications.length,
    active: applications.filter(a => ["applied", "screening", "interview"].includes(a.status)).length,
    offers: applications.filter(a => a.status === "offer").length,
    ghosted: applications.filter(a => a.status === "ghosted").length
  }), [applications]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">T</div><div><strong>TrustHire</strong><span>Candidate intelligence</span></div></div>
        <div className="nav-label">WORKSPACE</div>
        {[
          ["overview", "◫", "Overview"],
          ["applications", "▤", "Applications"],
          ["verify", "⌕", "Verify opportunity"]
        ].map(([key, icon, label]) => (
          <button key={key} className={`nav-item ${activeTab === key ? "active" : ""}`} onClick={() => setActiveTab(key)}>
            <span>{icon}</span>{label}
          </button>
        ))}
        <div className="sidebar-note"><div className="live-dot" /> Early development preview <p>Help make recruitment more transparent.</p></div>
        <div className="sidebar-footer">TRUSTHIRE · LOCAL DEVELOPMENT</div>
      </aside>

      <main className="main">
        <header className="topbar"><div><span className="eyebrow">YOUR WORKSPACE</span><h1>{activeTab === "overview" ? "Overview" : activeTab === "applications" ? "Application tracker" : "Opportunity verifier"}</h1></div><div className="profile"><div className="avatar">G</div><span>Guest workspace</span></div></header>
        {error && <div className="alert">{error}</div>}

        {activeTab === "overview" && <>
          <section className="welcome"><div><span className="eyebrow light">YOUR JOB SEARCH, WITH MORE CLARITY</span><h2>Make every opportunity<br/>a little more transparent.</h2><p>Track your applications and check suspicious recruitment messages in one place.</p><button className="button button-light" onClick={() => setActiveTab("applications")}>Track an application <span>→</span></button></div><div className="welcome-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="shield">✓</div><div className="orbit-label">CANDIDATE FIRST</div></div></section>
          <section className="stats-grid">
            <Stat label="Applications tracked" value={counts.total} detail="Across your job search" />
            <Stat label="Active applications" value={counts.active} detail="Awaiting an outcome" />
            <Stat label="Offers received" value={counts.offers} detail="Recorded in your tracker" />
            <Stat label="Marked as ghosted" value={counts.ghosted} detail="Confirmed by you" />
          </section>
          <section className="content-grid">
            <div className="panel"><div className="panel-heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h3>Your applications</h3></div><button className="text-button" onClick={() => setActiveTab("applications")}>View all →</button></div><ApplicationList applications={applications.slice(0, 5)} loading={loading} onStatus={updateStatus}/></div>
            <div className="panel quick-panel"><span className="eyebrow">QUICK CHECK</span><h3>Something feel suspicious?</h3><p>Check a job description, recruiter message or offer text for warning signs.</p><button className="button button-dark" onClick={() => setActiveTab("verify")}>Check an opportunity <span>→</span></button><div className="privacy-note">Your safety comes first. The current checker is an early prototype, not a fraud verdict.</div></div>
          </section>
        </>}

        {activeTab === "applications" && <section className="content-grid tracker-layout">
          <div className="panel"><div className="panel-heading"><div><span className="eyebrow">YOUR JOB SEARCH</span><h3>All applications</h3></div><span className="count-pill">{applications.length} total</span></div><ApplicationList applications={applications} loading={loading} onStatus={updateStatus}/></div>
          <div className="panel form-panel"><span className="eyebrow">NEW ENTRY</span><h3>Track an application</h3><p className="muted">Keep a record of where and when you applied.</p><form onSubmit={addApplication} className="form">
            <label>Company name<input required value={company} onChange={e => setCompany(e.target.value)} placeholder="e.g. Acme Technologies"/></label>
            <label>Role / position<input required value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Software Engineer Intern"/></label>
            <label>Application source <span className="optional">OPTIONAL</span><input value={source} onChange={e => setSource(e.target.value)} placeholder="Company careers page, LinkedIn..."/></label>
            <button className="button button-dark" type="submit">Save application <span>→</span></button>
          </form></div>
        </section>}

        {activeTab === "verify" && <section className="verify-layout">
          <div className="panel verify-panel"><span className="eyebrow">RECRUITMENT SAFETY CHECK</span><h3>Check before you trust.</h3><p className="muted">Paste the text of a job description, offer or recruiter message. We'll look for basic warning signs.</p>
            <form onSubmit={analyzeOpportunity} className="form"><label>Opportunity or message text<textarea required minLength="20" maxLength="20000" value={verifyText} onChange={e => setVerifyText(e.target.value)} placeholder={"Paste the job description, offer text or recruiter message here...\n\nDo not include Aadhaar, PAN, bank details, passwords or OTPs."}/></label><div className="form-foot"><span>{verifyText.length.toLocaleString()} / 20,000 characters</span><button className="button button-dark" disabled={verifying || verifyText.trim().length < 20}>{verifying ? "Checking..." : "Analyze warning signs →"}</button></div></form>
          </div>
          <div className="panel result-panel"><span className="eyebrow">ANALYSIS RESULT</span>{!verification ? <div className="empty-result"><div className="result-icon">⌕</div><h3>Your result will appear here</h3><p>We will show detected signals, their severity and what you should verify independently.</p></div> : <><div className={`risk risk-${verification.risk_level}`}><span>Prototype risk indicator</span><strong>{verification.risk_level.toUpperCase()} · {verification.risk_score}/100</strong></div><h3>Signals found ({verification.flags.length})</h3>{verification.flags.length === 0 ? <p className="muted">No configured warning patterns were detected. This does not establish that the opportunity is genuine.</p> : verification.flags.map(flag => <div className="flag" key={flag.code}><div><strong>{flag.code.replaceAll("_", " ")}</strong><span className={`severity severity-${flag.severity}`}>{flag.severity}</span></div><p>{flag.explanation}</p></div>)}<p className="disclaimer">{verification.disclaimer}</p></>}</div>
        </section>}
        <footer className="page-footer">TrustHire is an early prototype. Risk indicators are not proof of fraud. <span>Built for candidate transparency.</span></footer>
      </main>
    </div>
  );
}

function Stat({label, value, detail}) {
  return <div className="stat-card"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}

function ApplicationList({applications, loading, onStatus}) {
  if (loading) return <div className="empty-state">Loading applications...</div>;
  if (!applications.length) return <div className="empty-state"><div className="empty-symbol">▤</div><strong>No applications yet</strong><p>Add your first application to start tracking your search.</p></div>;
  return <div className="application-list">{applications.map(app => <div className="application-row" key={app._id}><div className="company-avatar">{(app.company || "?").slice(0,1).toUpperCase()}</div><div className="application-info"><strong>{app.role}</strong><span>{app.company} · {new Date(app.appliedAt).toLocaleDateString()}</span></div><select aria-label={`Status for ${app.company}`} value={app.status} onChange={e => onStatus(app._id, e.target.value)}>{statuses.map(status => <option key={status} value={status}>{status[0].toUpperCase()+status.slice(1)}</option>)}</select></div>)}</div>;
}

export default App;
