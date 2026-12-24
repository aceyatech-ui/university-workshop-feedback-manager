"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type FeedbackEntry = {
  id: string;
  workshop: string;
  attendee: string;
  message: string;
  submittedAt: string;
};

const storageKey = "campuspulse-feedback";

function cleanFeedback(message: string) {
  return message
    .trim()
    .toLowerCase()
    .replace(/speaker/gi, "presenter")
    .split(/\s+/)
    .filter(Boolean)
    .join(" ")
    .replace(/^\w/, (letter) => letter.toUpperCase());
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default function HomePage() {
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  const [workshop, setWorkshop] = useState("");
  const [attendee, setAttendee] = useState("");
  const [message, setMessage] = useState("");
  const [activeView, setActiveView] = useState<"overview" | "feedback">("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [notice, setNotice] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWorkshop, setEditWorkshop] = useState("");
  const [editAttendee, setEditAttendee] = useState("");
  const [editMessage, setEditMessage] = useState("");

  useEffect(() => {
    try {
      const savedEntries = window.localStorage.getItem(storageKey);
      if (savedEntries) {
        setEntries(JSON.parse(savedEntries) as FeedbackEntry[]);
      }
    } catch {
      setNotice("Saved feedback could not be loaded in this browser.");
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (storageReady) {
      window.localStorage.setItem(storageKey, JSON.stringify(entries));
    }
  }, [entries, storageReady]);

  const greatCount = useMemo(
    () => entries.filter((entry) => entry.message.toLowerCase().includes("great")).length,
    [entries],
  );

  const visibleEntries = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return entries;
    return entries.filter((entry) =>
      [entry.workshop, entry.attendee, entry.message].some((value) =>
        value.toLowerCase().includes(query),
      ),
    );
  }, [entries, searchTerm]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanedMessage = cleanFeedback(message);

    if (!workshop.trim() || !cleanedMessage) {
      setNotice("Add a workshop name and feedback message before submitting.");
      return;
    }

    const newEntry: FeedbackEntry = {
      id: crypto.randomUUID(),
      workshop: workshop.trim(),
      attendee: attendee.trim() || "Anonymous",
      message: cleanedMessage,
      submittedAt: new Date().toISOString(),
    };

    setEntries((currentEntries) => [newEntry, ...currentEntries]);
    setWorkshop("");
    setAttendee("");
    setMessage("");
    setNotice("Feedback saved successfully.");
    setActiveView("feedback");
  }

  function handleDelete(entryId: string) {
    setEntries((currentEntries) => currentEntries.filter((entry) => entry.id !== entryId));
    setNotice("Feedback entry deleted.");
  }

  function startEditing(entry: FeedbackEntry) {
    setEditingId(entry.id);
    setEditWorkshop(entry.workshop);
    setEditAttendee(entry.attendee === "Anonymous" ? "" : entry.attendee);
    setEditMessage(entry.message);
    setNotice("");
  }

  function cancelEditing() {
    setEditingId(null);
    setEditWorkshop("");
    setEditAttendee("");
    setEditMessage("");
  }

  function saveEditedFeedback(entryId: string) {
    const cleanedMessage = cleanFeedback(editMessage);
    if (!editWorkshop.trim() || !cleanedMessage) {
      setNotice("Workshop name and feedback message cannot be empty.");
      return;
    }

    setEntries((currentEntries) =>
      currentEntries.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              workshop: editWorkshop.trim(),
              attendee: editAttendee.trim() || "Anonymous",
              message: cleanedMessage,
            }
          : entry,
      ),
    );
    cancelEditing();
    setNotice("Feedback updated successfully.");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setActiveView("overview")}>
          <span className="brand-mark">C</span>
          <span>
            <strong>CampusPulse</strong>
            <small>WORKSHOP INSIGHTS</small>
          </span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <button
            className={activeView === "overview" ? "nav-link active" : "nav-link"}
            onClick={() => setActiveView("overview")}
          >
            <span className="nav-icon">⌂</span>
            Overview
          </button>
          <button
            className={activeView === "feedback" ? "nav-link active" : "nav-link"}
            onClick={() => setActiveView("feedback")}
          >
            <span className="nav-icon">▤</span>
            Feedback
            <span className="nav-count">{entries.length}</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-dot" />
            <div>
              <strong>Local workspace</strong>
              <p>Your entries are saved in this browser.</p>
            </div>
          </div>
          <span className="sidebar-version">MVP · VERSION 1.0</span>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> {activeView === "overview" ? "Overview" : "Feedback"}</div>
          <div className="topbar-right">
            <span className="status-indicator" />
            <span>Feedback workspace</span>
            <div className="avatar">SA</div>
          </div>
        </header>

        <div className="content">
          {activeView === "overview" ? (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">STUDENT AFFAIRS</p>
                  <h1>Workshop feedback</h1>
                  <p className="page-description">
                    A clear view of what students are saying about your campus workshops.
                  </p>
                </div>
                <button className="primary-button" onClick={() => document.getElementById("feedback-form")?.scrollIntoView({ behavior: "smooth" })}>
                  <span>＋</span> Add feedback
                </button>
              </section>

              <section className="stat-grid" aria-label="Feedback statistics">
                <article className="stat-card">
                  <div className="stat-top"><span>Total responses</span><span className="stat-icon blue">▤</span></div>
                  <strong>{entries.length}</strong>
                  <p>Feedback entries collected</p>
                </article>
                <article className="stat-card">
                  <div className="stat-top"><span>Positive mentions</span><span className="stat-icon pale">↗</span></div>
                  <strong>{greatCount}</strong>
                  <p>Entries containing “great”</p>
                </article>
                <article className="stat-card">
                  <div className="stat-top"><span>Workshops covered</span><span className="stat-icon pale">▦</span></div>
                  <strong>{new Set(entries.map((entry) => entry.workshop.toLowerCase())).size}</strong>
                  <p>Unique workshop names</p>
                </article>
              </section>

              <section className="dashboard-grid">
                <article className="panel form-panel" id="feedback-form">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">NEW RESPONSE</p>
                      <h2>Collect feedback</h2>
                    </div>
                    <span className="panel-icon">＋</span>
                  </div>
                  <p className="panel-description">Add a student's workshop experience to the feedback record.</p>

                  <form onSubmit={handleSubmit} className="feedback-form">
                    <label htmlFor="workshop">Workshop name</label>
                    <input
                      id="workshop"
                      value={workshop}
                      onChange={(event) => setWorkshop(event.target.value)}
                      placeholder="e.g. Introduction to Computer Science"
                      required
                    />

                    <label htmlFor="attendee">Student name <span className="optional">OPTIONAL</span></label>
                    <input
                      id="attendee"
                      value={attendee}
                      onChange={(event) => setAttendee(event.target.value)}
                      placeholder="Enter a name or leave blank"
                    />

                    <label htmlFor="message">Feedback message</label>
                    <textarea
                      id="message"
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="What did the student think about the workshop?"
                      rows={5}
                      required
                    />
                    <p className="field-hint">Extra spaces are removed and “speaker” is standardized to “presenter”.</p>

                    <button className="primary-button submit-button" type="submit">Save feedback <span>→</span></button>
                  </form>
                  {notice && <p className="notice" role="status">{notice}</p>}
                </article>

                <article className="panel recent-panel">
                  <div className="panel-heading">
                    <div>
                      <p className="eyebrow">LATEST ACTIVITY</p>
                      <h2>Recent feedback</h2>
                    </div>
                    <button className="text-button" onClick={() => setActiveView("feedback")}>View all <span>→</span></button>
                  </div>
                  {entries.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">▤</div>
                      <strong>No feedback yet</strong>
                      <p>Submitted responses will appear here.</p>
                    </div>
                  ) : (
                    <div className="recent-list">
                      {entries.slice(0, 4).map((entry) => (
                        <div className="recent-item" key={entry.id}>
                          <div className="entry-avatar">{entry.attendee.slice(0, 1).toUpperCase()}</div>
                          <div className="recent-copy">
                            <strong>{entry.attendee}</strong>
                            <span>{entry.workshop}</span>
                            <p>{entry.message}</p>
                          </div>
                          <time>{formatDate(entry.submittedAt)}</time>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              </section>
            </>
          ) : (
            <>
              <section className="page-heading">
                <div>
                  <p className="eyebrow">RESPONSE LIBRARY</p>
                  <h1>All feedback</h1>
                  <p className="page-description">Browse and search the feedback submitted by students.</p>
                </div>
                <button className="primary-button" onClick={() => setActiveView("overview")}>＋ Add feedback</button>
              </section>

              <section className="panel feedback-list-panel">
                <div className="list-toolbar">
                  <div>
                    <h2>Feedback entries</h2>
                    <p>{entries.length} {entries.length === 1 ? "response" : "responses"} recorded</p>
                  </div>
                  <input
                    className="search-input"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search feedback..."
                    aria-label="Search feedback"
                  />
                </div>
                {visibleEntries.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">⌕</div>
                    <strong>{entries.length === 0 ? "No responses to show" : "No matching feedback"}</strong>
                    <p>{entries.length === 0 ? "Submit the first workshop response to get started." : "Try another search term."}</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr><th>STUDENT</th><th>WORKSHOP</th><th>FEEDBACK</th><th>DATE</th><th><span className="sr-only">Actions</span></th></tr>
                      </thead>
                      <tbody>
                        {visibleEntries.map((entry) => (
                          <tr key={entry.id}>
                            {editingId === entry.id ? (
                              <>
                                <td>
                                  <input
                                    className="edit-field"
                                    aria-label="Student name"
                                    value={editAttendee}
                                    onChange={(event) => setEditAttendee(event.target.value)}
                                    placeholder="Anonymous"
                                  />
                                </td>
                                <td>
                                  <input
                                    className="edit-field"
                                    aria-label="Workshop name"
                                    value={editWorkshop}
                                    onChange={(event) => setEditWorkshop(event.target.value)}
                                  />
                                </td>
                                <td className="message-cell">
                                  <textarea
                                    className="edit-field edit-message"
                                    aria-label="Feedback message"
                                    value={editMessage}
                                    onChange={(event) => setEditMessage(event.target.value)}
                                  />
                                </td>
                                <td>{formatDate(entry.submittedAt)}</td>
                                <td className="row-actions">
                                  <button className="save-button" onClick={() => saveEditedFeedback(entry.id)}>Save</button>
                                  <button className="edit-button" onClick={cancelEditing}>Cancel</button>
                                </td>
                              </>
                            ) : (
                              <>
                                <td><strong>{entry.attendee}</strong></td>
                                <td>{entry.workshop}</td>
                                <td className="message-cell">{entry.message}</td>
                                <td>{formatDate(entry.submittedAt)}</td>
                                <td className="row-actions">
                                  <button className="edit-button" onClick={() => startEditing(entry)}>Edit</button>
                                  <button className="delete-button" onClick={() => handleDelete(entry.id)} aria-label={`Delete feedback from ${entry.attendee}`}>Delete</button>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
          <footer className="page-footer">CampusPulse <span>·</span> University Workshop Feedback Manager</footer>
        </div>
      </section>
    </main>
  );
}
