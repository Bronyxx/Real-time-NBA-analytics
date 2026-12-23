import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Star,
  RefreshCw,
  ChevronDown,
  Radio,
  LayoutGrid,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./style.css";
import {
  teams,
  name,
  today,
  shift,
  format,
  phase,
  label,
  getGames,
} from "./games";
import { sample } from "./demo";

const demo = new URLSearchParams(location.search).has("demo");
const key = "courtside.saved." + (demo ? "demo" : "nba");
function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) return saved;
  } catch {}
  return [];
}
function Logo({ code }) {
  const [broken, setBroken] = useState(false);
  if (!teams[code] || broken) return <span className="fallback">{code}</span>;
  return (
    <img
      alt=""
      onError={() => setBroken(true)}
      src={
        "https://cdn.nba.com/logos/nba/161061" +
        teams[code][0] +
        "/global/L/logo.svg"
      }
    />
  );
}
function DateStrip({ date, select }) {
  return (
    <div className="dates">
      <button
        aria-label="Previous week"
        onClick={() => select(shift(date, -7))}
      >
        <ChevronLeft />
      </button>
      {[-3, -2, -1, 0, 1, 2, 3].map((n) => {
        const day = shift(date, n);
        return (
          <button
            key={day}
            className={Math.abs(n) > 1 ? "outer" : ""}
            aria-pressed={!n}
            onClick={() => select(day)}
          >
            {day === today() ? "Today" : format(day, { weekday: "short" })}
            <strong>{format(day, { month: "short", day: "numeric" })}</strong>
          </button>
        );
      })}
      <button aria-label="Next week" onClick={() => select(shift(date, 7))}>
        <ChevronRight />
      </button>
    </div>
  );
}
function Status({ game }) {
  return <span className={"status " + phase(game)}>{label(game)}</span>;
}
function Spotlight({ game }) {
  const scored = ["Live", "Final"].includes(phase(game));
  function side(code, venue) {
    return (
      <div className="side">
        <Logo key={code} code={code} />
        <div>
          <small>{venue}</small>
          <h3>{name(code)}</h3>
        </div>
      </div>
    );
  }
  return (
    <section className="hero" aria-label="Featured matchup">
      <svg
        viewBox="0 0 1080 240"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g fill="none" stroke="white" strokeWidth="2">
          <path d="M540 0V240 M0 40H180V200H0 M1080 40H900V200H1080 M295 0Q350 120 295 240 M785 0Q730 120 785 240" />
          {[180, 540, 900].map((x) => (
            <circle key={x} cx={x} cy="120" r="80" />
          ))}
        </g>
      </svg>
      {side(game.awayTeam, "Away")}
      <div className="center">
        <Status game={game} />
        <div className="score">
          {scored ? (
            <>
              {game.awayScore}
              <i>–</i>
              {game.homeScore}
            </>
          ) : (
            "VS"
          )}
        </div>
        <small>
          {scored
            ? game.awayScore === game.homeScore
              ? "Tied game"
              : (game.awayScore > game.homeScore
                  ? game.awayTeam
                  : game.homeTeam) +
                (phase(game) === "Final" ? " won by " : " leads by ") +
                Math.abs(game.homeScore - game.awayScore)
            : "Scheduled matchup"}
        </small>
      </div>
      {side(game.homeTeam, "Home")}
    </section>
  );
}
function Card({ game: g, active, choose, saved, toggle }) {
  const scored = ["Live", "Final"].includes(phase(g));
  function row(code, points, opp) {
    return (
      <span className="row">
        <Logo key={code} code={code} />
        {name(code)}
        <b className={points < opp ? "behind" : ""}>{scored ? points : "–"}</b>
      </span>
    );
  }
  return (
    <article className={active ? "active" : ""}>
      <button className="game" aria-pressed={active} onClick={choose}>
        <Status game={g} />
        {row(g.awayTeam, g.awayScore, g.homeScore)}
        {row(g.homeTeam, g.homeScore, g.awayScore)}
      </button>
      <button
        aria-label={
          (saved ? "Unsave " : "Save ") + g.awayTeam + " at " + g.homeTeam
        }
        aria-pressed={saved}
        className="star"
        onClick={toggle}
      >
        <Star fill={saved ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
function App() {
  const [date, setDate] = useState(today);
  const [bucket, setBucket] = useState("All");
  const [team, setTeam] = useState("");
  const [saved, setSaved] = useState(readSaved);
  const [onlySaved, setOnlySaved] = useState(false);
  const [selected, setSelected] = useState();
  const [result, setResult] = useState({});
  const [busy, setBusy] = useState(true);
  const [reload, refresh] = useState(0);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    async function load() {
      setBusy(true);
      try {
        const games = demo
          ? sample(date, today())
          : await getGames(
              date,
              AbortSignal.any([signal, AbortSignal.timeout(15000)]),
            );
        if (!signal.aborted) setResult({ date, games, time: new Date() });
      } catch (e) {
        if (!signal.aborted)
          setResult((prev) => ({ ...prev, error: e.message }));
      } finally {
        if (!signal.aborted) {
          setBusy(false);
          if (!demo && date === today())
            timer = setTimeout(() => {
              if (!document.hidden) load();
            }, 60000);
        }
      }
    }
    function resume() {
      if (!document.hidden && date === today() && !demo) refresh((n) => n + 1);
    }
    document.addEventListener("visibilitychange", resume);
    load();
    return () => {
      clearTimeout(timer);
      controller.abort();
      document.removeEventListener("visibilitychange", resume);
    };
  }, [date, reload]);
  function select(value) {
    if (!value || value === date) return;
    setResult({});
    setBusy(true);
    setDate(value);
    setSelected();
    setBucket("All");
  }
  function toggle(id) {
    const next = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
  }
  const games = result.date === date ? result.games || [] : [];
  const id = (g) => date + "/" + g.id;
  const list = games.filter(
    (g) =>
      (!onlySaved || saved.includes(id(g))) &&
      (!team || [g.homeTeam, g.awayTeam].includes(team)),
  );
  const shown = list.filter((g) => bucket === "All" || phase(g) === bucket);
  const featured =
    shown.find((g) => g.id === selected) ||
    shown.find((g) => phase(g) === "Live") ||
    shown[0];
  return (
    <>
      <header>
        <div className="wrap">
          <div className="brand">
            <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="17" fill="#ff6a31" />
              <path
                d="M0 18H36M18 0V36M6 5Q23 18 6 31M30 5Q13 18 30 31"
                stroke="#141821"
                strokeWidth="2"
                fill="none"
                transform="rotate(32 18 18)"
              />
            </svg>
            COURTSIDE
          </div>
          <nav>
            {["Scoreboard", "Saved"].map((text, i) => (
              <button
                key={text}
                aria-pressed={onlySaved === !!i}
                onClick={() => {
                  setOnlySaved(!!i);
                  setBucket("All");
                  setTeam("");
                }}
              >
                {i ? <Star /> : <LayoutGrid />}
                {text}
              </button>
            ))}
          </nav>
          <span className="source">
            <Radio />
            {demo ? "Demo data" : "NBA scores"}
          </span>
        </div>
      </header>
      <main className="wrap">
        <div className="line">
          <h1>{onlySaved ? "Saved games" : "NBA Scoreboard"}</h1>
          <div className="tools">
            <button className="box" onClick={() => select(today())}>
              Today
            </button>
            <label className="box">
              <CalendarDays />
              <span>
                {format(date, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <input
                aria-label="Choose game date"
                type="date"
                value={date}
                min="1946-01-01"
                max="9999-12-31"
                onChange={(e) => {
                  if (e.target.validity.valid) select(e.target.value);
                }}
              />
            </label>
          </div>
        </div>
        {demo && <div className="notice">Demo data</div>}
        <DateStrip date={date} select={select} />
        {storageError && (
          <p role="alert">Saved games will only last until this page closes.</p>
        )}
        {result.error && (
          <p role="alert">
            Scores unavailable. {result.error}{" "}
            {result.games ? "Showing the previous results. " : ""}
            <button onClick={() => refresh((n) => n + 1)}>Retry</button>
            {!demo && <a href="?demo">View demo</a>}
          </p>
        )}
        {featured && <Spotlight game={featured} />}
        <div className="line controls">
          <div className="filters">
            {["All", "Live", "Final", "Upcoming"].map((b) => (
              <button
                key={b}
                aria-pressed={b === bucket}
                onClick={() => setBucket(b)}
              >
                {b === "All" ? "All games" : b}{" "}
                <span>
                  {b === "All"
                    ? list.length
                    : list.filter((g) => phase(g) === b).length}
                </span>
              </button>
            ))}
          </div>
          <label className="box team">
            <select
              aria-label="Filter by team"
              value={team}
              onChange={(e) => {
                setTeam(e.target.value);
                setBucket("All");
              }}
            >
              <option value="">All teams</option>
              {Object.keys(teams).map((t) => (
                <option key={t} value={t}>
                  {name(t)}
                </option>
              ))}
            </select>
            <ChevronDown />
          </label>
        </div>
        <div className="grid">
          {shown.map((g) => (
            <Card
              key={id(g)}
              game={g}
              active={featured === g}
              choose={() => setSelected(g.id)}
              saved={saved.includes(id(g))}
              toggle={() => toggle(id(g))}
            />
          ))}
        </div>
        {!shown.length && (
          <section className="empty" role="status">
            {busy ? (
              "Loading scores…"
            ) : result.error ? (
              "Check your gateway and Player service."
            ) : onlySaved && !team && bucket === "All" ? (
              "No games saved for this date. Star a game on the scoreboard."
            ) : team || bucket !== "All" ? (
              <button
                onClick={() => {
                  setTeam("");
                  setBucket("All");
                }}
              >
                No matches. Clear filters
              </button>
            ) : (
              "No games scheduled for this date."
            )}
          </section>
        )}
        <footer>
          All game dates and times Eastern{" "}
          {demo ? (
            <a href="/">Exit demo</a>
          ) : (
            <button disabled={busy} onClick={() => refresh((n) => n + 1)}>
              <RefreshCw />
              {busy
                ? "Updating…"
                : result.time
                  ? "Fetched " +
                    result.time.toLocaleTimeString("en-US", {
                      timeZone: "America/New_York",
                    }) +
                    " ET"
                  : "Refresh"}
            </button>
          )}
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
