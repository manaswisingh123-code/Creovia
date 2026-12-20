import { useState } from "react";
const API = "http://localhost:5000/api";
const empty = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  about: "",
  skills: "",
  education: "",
  experience: "",
  projects: "",
  github: "",
  linkedin: "",
  template: "professional",
};
export default function App() {
  const [page, setPage] = useState("home");
  const [history, setHistory] = useState([]);
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(null);
  const [auth, setAuth] = useState({ name: "", email: "", password: "" });
  const [form, setForm] = useState(empty);
  const [portfolio, setPortfolio] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiAboutInput, setAiAboutInput] = useState("");
  const [aiProjectInput, setAiProjectInput] = useState("");
  function navigate(nextPage) {
    setHistory((oldHistory) => [...oldHistory, page]);
    setPage(nextPage);
    setMessage("");
  }
  function goBack() {
    setPage(history.at(-1) || "home");
    setHistory((oldHistory) => oldHistory.slice(0, -1));
    setMessage("");
  }
  const update = (setter) => (event) => {
    setter((oldData) => ({
      ...oldData,
      [event.target.name]: event.target.value,
    }));
  };
  async function request(path, options = {}) {
    const response = await fetch(API + path, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || data.error || "Request failed");
    }
    return data;
  }
  async function submitAuth(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const route = authMode === "login" ? "/auth/login" : "/auth/signup";
      const data = await request(route, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(auth),
      });
      if (authMode === "signup") {
        setMessage("Account created. Please sign in.");
        setAuthMode("login");
      } else {
        localStorage.setItem("creoviaToken", data.token);
        setUser(data.user);
        setForm({
          ...empty,
          fullName: data.user.name,
          email: data.user.email,
        });
        setPage("builder");
        setHistory([]);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function savePortfolio(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const data = await request("/portfolios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("creoviaToken"),
        },
        body: JSON.stringify(form),
      });
      setPortfolio(data.portfolio);
      navigate("preview");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function generateAI(endpoint, information, target) {
    if (!information.trim()) {
      setMessage("Please enter some details first.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const data = await request("/ai/" + endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ information }),
      });
      if (target === "about") {
        setForm((oldForm) => ({ ...oldForm, about: data.result }));
      } else {
        setForm((oldForm) => ({ ...oldForm, projects: data.result }));
      }
      setMessage(
        target === "about"
          ? "About Me text generated and added to your form."
          : "Project descriptions generated and added to your form."
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }
  function logout() {
    localStorage.removeItem("creoviaToken");
    setUser(null);
    setPortfolio(null);
    setForm(empty);
    setPage("home");
    setHistory([]);
  }
  function field(label, name, type = "text", required = false) {
    return (
      <label>
        {label}
        <input
          name={name}
          type={type}
          value={form[name] || ""}
          onChange={update(setForm)}
          required={required}
        />
      </label>
    );
  }
  function section(label, name, placeholder) {
    return (
      <label>
        {label}
        <textarea
          name={name}
          value={form[name] || ""}
          onChange={update(setForm)}
          placeholder={placeholder}
          rows="3"
        />
      </label>
    );
  }
  function backButton() {
    return (
      <button type="button" className="outline back" onClick={goBack}>
        ← Back
      </button>
    );
  }
  return (
    <div className="app">
      <header>
        <button
          className="brand"
          onClick={() => {
            setPage("home");
            setHistory([]);
          }}
        >
          creovia<span>.</span>
        </button>
        <nav>
          {user ? (
            <>
              <span>Hi, {user.name}</span>
              <button className="outline" onClick={() => navigate("builder")}>
                Create portfolio
              </button>
              <button className="outline" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <button
              className="outline"
              onClick={() => {
                navigate("auth");
                setAuthMode("login");
              }}
            >
              Login
            </button>
          )}
        </nav>
      </header>
      {page === "home" && (
        <main className="hero">
          <center>
          <p className="eyebrow">CREATE YOUR VISION.</p>
          <h1>
            Builds a Portfolio That
            <br />
            <span>Represent You.</span>
          </h1>
          <p className="lead">
            Create a clean, professional portfolio in minutes. Add your details
            and let your work speak.
          </p>
          <button
            onClick={() => {
              navigate("auth");
              setAuthMode("login");
            }}
          >
            Build my portfolio →
          </button>
          </center>
          <div className="steps">
            <article>
              <b>01</b>
              <h3>Sign in</h3>
              <p>Access your Creovia account.</p>
            </article>
            <article>
              <b>02</b>
              <h3>Add your details</h3>
              <p>Use one versatile style for every portfolio.</p>
            </article>
            <article>
              <b>03</b>
              <h3>Generate</h3>
              <p>Preview and download your portfolio.</p>
            </article>
          </div>
        </main>
      )}
      {page === "auth" && (
        <main className="panel narrow">
          {backButton()}
          <p className="eyebrow">CREOVIA ACCOUNT</p>
          <h2>{authMode === "login" ? "Welcome back" : "Create an account"}</h2>
          <form onSubmit={submitAuth}>
            {authMode === "signup" && (
              <label>
                Full name
                <input
                  name="name"
                  value={auth.name}
                  onChange={update(setAuth)}
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                name="email"
                type="email"
                value={auth.email}
                onChange={update(setAuth)}
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                value={auth.password}
                onChange={update(setAuth)}
                required
                minLength="6"
              />
            </label>
            <button disabled={busy}>
              {busy
                ? "Please wait…"
                : authMode === "login"
                  ? "Sign in"
                  : "Sign up"}
            </button>
          </form>
          <p className="switch">
            {authMode === "login"
              ? "New to Creovia?"
              : "Already have an account?"}{" "}
            <button
              className="text"
              onClick={() => {
                setAuthMode(authMode === "login" ? "signup" : "login");
                setMessage("");
              }}
            >
              {authMode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
          {message && <p className="message">{message}</p>}
        </main>
      )}
      {page === "builder" && (
        <main className="panel">
          <div className="toprow">
            {backButton()}
            <p className="eyebrow">PORTFOLIO BUILDER</p>
          </div>
          <h2>Tell us about yourself</h2>
          <p className="lead small">
            Your portfolio uses Creovia’s versatile default design, suitable
            for developer, business, and creative profiles.
          </p>
          <form className="formgrid" onSubmit={savePortfolio}>
            {field("Full name", "fullName", "text", true)}
            {field("Professional title", "title", "text", true)}
            {field("Email", "email", "email", true)}
            {field("Phone", "phone", "tel")}
            {field("Location", "location")}
            {field("GitHub URL", "github", "url")}
            {field("LinkedIn URL", "linkedin", "url")}
            {section("About me", "about", "A short introduction about you…")}
            <div className="airow">
              <textarea
                value={aiAboutInput}
                onChange={(event) => setAiAboutInput(event.target.value)}
                placeholder="Enter your skills, education, experience and career interests for AI About Me…"
                rows="2"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  generateAI("generate-about", aiAboutInput, "about")
                }
              >
                {busy ? "Generating…" : "AI Generate About Me"}
              </button>
            </div>
            {section("Skills (comma separated)", "skills", "JavaScript, React, SQL")}
            {section("Education", "education", "Degree, institution and year")}
            {section("Experience", "experience", "Internships or experience")}
            {section("Projects", "projects", "Project name and a short description")}
            <div className="airow">
              <textarea
                value={aiProjectInput}
                onChange={(event) => setAiProjectInput(event.target.value)}
                placeholder="Describe your project(s), technologies and features for AI description generation…"
                rows="2"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  generateAI("generate-project", aiProjectInput, "projects")
                }
              >
                {busy ? "Generating…" : "AI Generate Project Description"}
              </button>
            </div>
            <div className="actions">
              <button disabled={busy}>
                {busy ? "Saving…" : "Generate portfolio →"}
              </button>
            </div>
          </form>
          {message && <p className="message">{message}</p>}
        </main>
      )}
      {page === "preview" && portfolio && (
        <main className="panel preview">
          <div className="toprow no-print">
            {backButton()}
            <div className="actions">
              <button
                className="outline"
                onClick={() => {
                  setForm(portfolio);
                  navigate("builder");
                }}
              >
                Edit details
              </button>
              <button onClick={() => window.print()}>Print / Save PDF</button>
            </div>
          </div>
          <article className="paper pastel-portfolio">

  <div className="pp-nav">
    <strong>creovia<span>.</span></strong>
    <small>PERSONAL PORTFOLIO</small>
  </div>

  <div className="pp-hero">
    <div className="pp-hero-content">
      <span className="pp-label">WELCOME TO MY PORTFOLIO</span>
      <h1>{portfolio.fullName}</h1>
      <h2><strong>{portfolio.title}</strong></h2>

      <div className="pp-contact-details">
  {portfolio.location && (
    <span>⚲ {portfolio.location}</span>
  )}
  {portfolio.phone && (
    <a href={`tel:${portfolio.phone}`}>☎ {portfolio.phone}</a>
  )}
  {portfolio.email && (
    <a href={`mailto:${portfolio.email}`}>✉ {portfolio.email}</a>
  )}
</div>
    </div>
    <div className="pp-decoration">✳</div>
  </div>

  <section className="pp-section">
    <div className="pp-section-title">
      <span>01</span>
      <div>
        <small>GET TO KNOW ME</small>
        <h3>About Me</h3>
      </div>
    </div>
    <div className="pp-about">
      <p>{portfolio.about || "A little introduction about me."}</p>
    </div>
  </section>

  <section className="pp-section pp-skills-section">
    <div className="pp-section-title">
      <span>02</span>
      <div>
        <small>MY TECHNICAL BACKGROUND</small>
        <h3>Skills & Technologies</h3>
      </div>
    </div>

    <div className="pp-skills">
      {(portfolio.skills || "").split(",").filter(s => s.trim()).map((skill, i) => (
        <span key={i}>{skill.trim()}</span>
      ))}
    </div>
  </section>

  <section className="pp-section">
    <div className="pp-section-title">
      <span>03</span>
      <div>
        <small>SELECTED WORK</small>
        <h3>My Projects</h3>
      </div>
    </div>

    <div className="pp-projects">
      {(portfolio.projects || "")
        .split(/(?=\d+\.\s*)/)
        .map(project => project.trim())
        .filter(Boolean)
        .map((project, i) => (
          <div className="pp-project-card" key={i}>
            <div className="pp-project-top">
              <span>PROJECT {String(i + 1).padStart(2, "0")}</span>
              <span>↗</span>
            </div>
            <p>{project.replace(/^\d+\.\s*/, "")}</p>
          </div>
        ))}
    </div>
  </section>

  <section className="pp-section pp-journey">
    <div className="pp-section-title">
      <span>04</span>
      <div>
        <small>ACADEMIC BACKGROUND</small>
        <h3>Education</h3>
      </div>
    </div>
    <div className="pp-info-card">
      <p>{portfolio.education || "Education details will appear here."}</p>
    </div>

    <div className="pp-section-title pp-experience-title">
      <span>05</span>
      <div>
        <small>PROFESSIONAL BACKGROUND</small>
        <h3>Experience</h3>
      </div>
    </div>
    <div className="pp-info-card">
      <p>{portfolio.experience || "Experience details will appear here."}</p>
    </div>
  </section>

 <section className="pp-section pp-connect">
  <div className="pp-section-title">
    <span>06</span>
    <div>
      <small>FIND ME ONLINE</small>
      <h3>Let's Connect</h3>
    </div>
  </div>

  <p className="pp-connect-text">
    Feel free to connect with me through my professional profiles.
  </p>

  <div className="pp-social-links">
  {portfolio.github && (
    <a href={portfolio.github} target="_blank" rel="noreferrer">
      <span>
        <b>GitHub</b>
        <small>{portfolio.github}</small>
      </span>
    </a>
  )}

  {portfolio.linkedin && (
    <a href={portfolio.linkedin} target="_blank" rel="noreferrer">
      <span>
        <b>LinkedIn</b>
        <small>{portfolio.linkedin}</small>
      </span>
    </a>
  )}
</div>
</section>
</article>
        </main>
      )}
      <footer className="sitefoot">Creovia · Create Your Vision</footer>
    </div>
  );
}