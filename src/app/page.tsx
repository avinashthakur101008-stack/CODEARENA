"use client";

import { useMemo, useState } from "react";

type Difficulty = "Easy" | "Medium" | "Hard";
type Problem = {
  id: string;
  title: string;
  category: string;
  difficulty: Difficulty;
  acceptance: string;
  solved: boolean;
};

const problems: Problem[] = [
  { id: "001", title: "Two Sum", category: "Arrays & Hashing", difficulty: "Easy", acceptance: "48.2%", solved: true },
  { id: "002", title: "Valid Parentheses", category: "Stack", difficulty: "Easy", acceptance: "41.7%", solved: true },
  { id: "003", title: "Longest Substring Without Repeating Characters", category: "Sliding Window", difficulty: "Medium", acceptance: "34.6%", solved: false },
  { id: "004", title: "Merge Two Sorted Lists", category: "Linked List", difficulty: "Easy", acceptance: "62.8%", solved: false },
  { id: "005", title: "Container With Most Water", category: "Two Pointers", difficulty: "Medium", acceptance: "55.1%", solved: false },
  { id: "006", title: "Binary Tree Level Order Traversal", category: "Trees", difficulty: "Medium", acceptance: "67.3%", solved: false },
  { id: "007", title: "Median of Two Sorted Arrays", category: "Binary Search", difficulty: "Hard", acceptance: "39.4%", solved: false },
  { id: "008", title: "Trapping Rain Water", category: "Dynamic Programming", difficulty: "Hard", acceptance: "58.9%", solved: false },
];

const leaders = [
  { name: "Olivia Chen", handle: "olivia.codes", score: "2,840", initials: "OC", color: "coral" },
  { name: "Ethan Parker", handle: "ethanp", score: "2,610", initials: "EP", color: "blue" },
  { name: "You", handle: "alex.morgan", score: "2,450", initials: "AM", color: "violet" },
  { name: "Sofia Ramirez", handle: "sofiar", score: "2,320", initials: "SR", color: "mint" },
];

const icons: Record<string, React.ReactNode> = {
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" /></>,
  trophy: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 7H4v2a4 4 0 0 0 4 4M17 7h3v2a4 4 0 0 1-4 4" /></>,
  chart: <><path d="M4 19V5M4 19h17M8 15l4-4 3 2 5-6" /><path d="M17 7h3v3" /></>,
  bookmark: <><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1.9-1.1 1.9-1.4-.5a8 8 0 0 1-1.7 1l-.2 1.5h-2.2l-.3-1.5a8 8 0 0 1-1.9 0l-.3 1.5H9.3l-.2-1.5a8 8 0 0 1-1.7-1L6 18l-1.1-1.9 1.1-.9a8 8 0 0 1-.2-2l-1.3-.7.8-2.1 1.5.2a8 8 0 0 1 1.3-1.4l-.4-1.4 1.9-1.1.9 1.1a8 8 0 0 1 2-.2l.7-1.3 2.1.8-.2 1.5a8 8 0 0 1 1.4 1.3l1.4-.4 1.1 1.9-1.1.9a8 8 0 0 1 .2 2l1.3.7-.8 2.1-1.5-.2a8 8 0 0 1-1.3 1.4" transform="translate(-1 -1) scale(.96)" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" /></>,
  flame: <><path d="M12 22a7 7 0 0 0 7-7c0-3.5-2-6-5-9-.2 2-1 3-2 3-1-3-3-5-5-6 0 4-3 7-3 12a8 8 0 0 0 8 7Z" /><path d="M12 22a4 4 0 0 0 4-4c0-1.8-1-3-2.5-4.5-.2 1.2-.8 2-1.5 2-1-1.7-1.7-2.4-2.7-3-.2 2-1.3 3.2-1.3 5.5a4 4 0 0 0 4 4Z" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3ZM19 15l1 2.5 2.5 1-2.5 1L19 22l-1-2.5-2.5-1 2.5-1L19 15Z" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  chevron: <><path d="m9 18 6-6-6-6" /></>,
  circle: <><circle cx="12" cy="12" r="9" /></>,
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}

function NavItem({ icon, label, active, href }: { icon: string; label: string; active?: boolean; href: string }) {
  return (
    <a className={`nav-item${active ? " active" : ""}`} href={href}>
      <Icon name={icon} size={19} />
      <span>{label}</span>
      {label === "Problems" && <span className="nav-count">128</span>}
    </a>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("All levels");
  const [problemTab, setProblemTab] = useState("All problems");
  const [showAll, setShowAll] = useState(false);
  const [period, setPeriod] = useState("This week");

  const filteredProblems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return problems.filter((problem) => {
      const matchesQuery =
        !normalizedQuery ||
        `${problem.title} ${problem.category} ${problem.id}`.toLowerCase().includes(normalizedQuery);
      const matchesDifficulty = difficulty === "All levels" || problem.difficulty === difficulty;
      const matchesTab =
        problemTab === "All problems" ||
        (problemTab === "Solved" && problem.solved) ||
        (problemTab === "Unsolved" && !problem.solved);
      return matchesQuery && matchesDifficulty && matchesTab;
    });
  }, [difficulty, problemTab, query]);

  const visibleProblems = showAll ? filteredProblems : filteredProblems.slice(0, 5);

  return (
    <div className="app-shell" id="top">
      <aside className="sidebar">
        <a className="brand" href="#top" aria-label="CodeArena home">
          <span className="brand-mark"><Icon name="code" size={21} /></span>
          <span>code<span className="brand-accent">arena</span></span>
        </a>

        <div className="sidebar-section-label">MENU</div>
        <nav className="primary-nav" aria-label="Main navigation">
          <NavItem icon="grid" label="Overview" active href="#top" />
          <NavItem icon="code" label="Problems" href="#problems" />
          <NavItem icon="trophy" label="Leaderboard" href="#leaderboard" />
          <NavItem icon="chart" label="My progress" href="#progress" />
          <NavItem icon="bookmark" label="Bookmarks" href="#problems" />
        </nav>

        <div className="sidebar-section-label topics-label">TOPICS</div>
        <a className="topic-link" href="#problems"><span className="topic-dot dot-violet" />Arrays &amp; Hashing</a>
        <a className="topic-link" href="#problems"><span className="topic-dot dot-blue" />Dynamic Programming</a>
        <a className="topic-link" href="#problems"><span className="topic-dot dot-orange" />Trees &amp; Graphs</a>
        <a className="topic-link" href="#problems"><span className="topic-dot dot-green" />Two Pointers</a>
        <a className="topic-more" href="#problems">Browse all topics <Icon name="arrow" size={15} /></a>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Icon name="spark" size={19} /></div>
            <strong>Level up your skills</strong>
            <p>Unlock guided paths and exclusive challenges.</p>
            <a href="#problems">Explore Pro <Icon name="arrow" size={14} /></a>
          </div>
          <NavItem icon="settings" label="Settings" href="#profile" />
          <a className="profile-link" id="profile" href="#profile">
            <span className="avatar avatar-user">AM</span>
            <span className="profile-copy"><strong>Alex Morgan</strong><small>Intermediate</small></span>
            <span className="profile-more">···</span>
          </a>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={15} /><strong>Overview</strong></div>
          <div className="topbar-actions">
            <label className="global-search">
              <Icon name="search" size={18} />
              <input aria-label="Search problems" placeholder="Search anything..." value={query} onChange={(event) => setQuery(event.target.value)} />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" size={19} /><i /></button>
            <span className="topbar-divider" />
            <span className="avatar avatar-user top-avatar">AM</span>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">YOUR CODING JOURNEY</p>
              <h1>Good morning, Alex <span className="wave">✦</span></h1>
              <p className="welcome-subtitle">Ready to sharpen your skills? You&apos;re doing great.</p>
            </div>
            <a className="streak-pill" href="#progress"><span className="streak-icon"><Icon name="flame" size={19} /></span><span><strong>12 day streak</strong><small>Your best is 16 days</small></span><Icon name="chevron" size={16} /></a>
          </section>

          <section className="hero-card" aria-label="Daily challenge">
            <div className="hero-content">
              <span className="hero-kicker"><Icon name="spark" size={14} /> DAILY CHALLENGE</span>
              <h2>Small steps.<br />Big breakthroughs.</h2>
              <p>One problem a day keeps the bugs away.<br />Your next win is just around the corner.</p>
              <a className="hero-button" href="#problems">Find your next challenge <Icon name="arrow" size={17} /></a>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
              <div className="art-spark spark-one">✳</div><div className="art-spark spark-two">✦</div>
              <div className="art-code-card"><span className="code-dots"><i /><i /><i /></span><span className="code-line"><b>const</b> <em>focus</em> = <strong>true</strong>;</span><span className="code-line indent"><b>while</b> (you.grow) &#123;</span><span className="code-line indent-two">solve(<em>oneMore</em>);</span><span className="code-line indent">&#125;</span><span className="code-cursor" /></div>
              <div className="art-badge"><Icon name="spark" size={18} /></div>
            </div>
            <div className="hero-pagination"><i className="selected" /><i /><i /></div>
          </section>

          <section className="stats-grid" id="progress" aria-label="Your statistics">
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon icon-lilac"><Icon name="check" size={18} /></span><span className="stat-change">+3 this week</span></div>
              <div className="stat-value">38<span className="stat-unit">/ 128</span></div><div className="stat-label">Problems solved</div>
              <div className="progress-track"><span className="progress-lilac" style={{ width: "30%" }} /></div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon icon-peach"><Icon name="flame" size={18} /></span><span className="stat-change">Personal best: 16</span></div>
              <div className="stat-value">12<span className="stat-unit"> days</span></div><div className="stat-label">Current streak</div>
              <div className="week-dots" aria-label="Active every day this week">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span className={index < 5 ? "done" : ""} key={`${day}-${index}`}>{index < 5 ? <Icon name="check" size={11} /> : day}</span>)}</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon icon-sky"><Icon name="chart" size={18} /></span><span className="stat-change positive">↑ 8 places</span></div>
              <div className="stat-value">#24</div><div className="stat-label">Your weekly rank</div>
              <div className="rank-note"><span className="rank-avatars"><i>JD</i><i>SK</i><i>+</i></span><span>Top 15% this week</span></div>
            </article>
          </section>

          <div className="content-grid">
            <section className="problems-panel panel" id="problems">
              <div className="panel-heading">
                <div><h2>Practice problems</h2><p>Keep your momentum going</p></div>
                <button className="text-button" onClick={() => setShowAll((value) => !value)}>{showAll ? "Show less" : "View all"} <Icon name="arrow" size={15} /></button>
              </div>
              <div className="problem-controls">
                <div className="problem-tabs" role="tablist" aria-label="Problem status">
                  {["All problems", "Unsolved", "Solved"].map((tab) => <button key={tab} role="tab" aria-selected={problemTab === tab} className={problemTab === tab ? "selected" : ""} onClick={() => setProblemTab(tab)}>{tab}{tab === "All problems" && <span>128</span>}</button>)}
                </div>
                <label className="difficulty-select"><span className="sr-only">Filter by difficulty</span><select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option>All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select><span className="select-chevron">⌄</span></label>
              </div>
              <div className="problem-list">
                <div className="problem-table-head"><span>PROBLEM</span><span>DIFFICULTY</span><span>ACCEPTANCE</span><span aria-label="Status" /></div>
                {visibleProblems.map((problem) => <article className="problem-row" key={problem.id}>
                  <span className={`problem-status ${problem.solved ? "is-solved" : ""}`}>{problem.solved ? <Icon name="check" size={13} /> : problem.id}</span>
                  <div className="problem-title"><a href="#problems">{problem.title}</a><span>{problem.category}</span></div>
                  <span className={`difficulty-tag ${problem.difficulty.toLowerCase()}`}>{problem.difficulty}</span>
                  <span className="acceptance">{problem.acceptance}</span>
                  <a className="row-action" href="#problems" aria-label={`Open ${problem.title}`}><Icon name="chevron" size={17} /></a>
                </article>)}
                {visibleProblems.length === 0 && <div className="empty-state"><span>No problems found</span><p>Try changing your search or filters.</p><button onClick={() => { setQuery(""); setDifficulty("All levels"); setProblemTab("All problems"); }}>Clear filters</button></div>}
              </div>
              <a className="problems-footer" href="#problems">Showing {visibleProblems.length} of {filteredProblems.length} problems <span>Browse problem set <Icon name="arrow" size={15} /></span></a>
            </section>

            <div className="right-column">
              <section className="leaderboard-panel panel" id="leaderboard">
                <div className="panel-heading leaderboard-heading">
                  <div><h2>Leaderboard</h2><p>See how you stack up</p></div>
                  <label className="period-select"><span className="sr-only">Leaderboard period</span><select value={period} onChange={(event) => setPeriod(event.target.value)}><option>This week</option><option>This month</option><option>All time</option></select><span>⌄</span></label>
                </div>
                <div className="leaderboard-list">{leaders.map((leader, index) => <div className={`leader-row${leader.name === "You" ? " current-user" : ""}`} key={leader.handle}>
                  <span className={`leader-rank${index < 3 ? ` rank-${index + 1}` : ""}`}>{String(index + 1).padStart(2, "0")}</span>
                  <span className={`avatar avatar-${leader.color}`}>{leader.initials}</span>
                  <span className="leader-info"><strong>{leader.name}</strong><small>{leader.handle}</small></span>
                  <span className="leader-score">{leader.score}<small> pts</small></span>
                </div>)}</div>
                <a className="leaderboard-link" href="#leaderboard">View full leaderboard <Icon name="arrow" size={15} /></a>
              </section>

              <section className="activity-panel panel">
                <div className="panel-heading activity-heading"><div><h2>Your activity</h2><p>Consistency is everything</p></div><span className="activity-total">42 <small>submissions</small></span></div>
                <div className="activity-chart" aria-label="Activity over the last four weeks">
                  <div className="activity-months"><span>Oct 1</span><span>Oct 8</span><span>Oct 15</span><span>Oct 21</span></div>
                  <div className="activity-grid">{Array.from({ length: 28 }, (_, index) => <span key={index} className={`heat heat-${[0, 1, 2, 4].includes(index) ? 0 : (index * 7 + 3) % 4}`} />)}</div>
                  <div className="activity-legend"><span>Less</span><i className="heat-0" /><i className="heat-1" /><i className="heat-2" /><i className="heat-3" /><span>More</span></div>
                </div>
              </section>

              <section className="tip-card">
                <span className="tip-icon"><Icon name="spark" size={17} /></span><div><strong>Tip of the day</strong><p>Break a big problem into smaller pieces. Every great solution starts with a first step.</p><a href="#problems">More tips <Icon name="arrow" size={13} /></a></div>
              </section>
            </div>
          </div>
          <footer className="page-footer"><span>© CodeArena</span><span>Built for curious minds <span className="footer-heart">♥</span></span></footer>
        </div>
      </main>
    </div>
  );
}
