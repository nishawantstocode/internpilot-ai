import { useEffect, useMemo, useState } from "react";

const statuses = ["Saved", "Applied", "Interview", "Rejected", "Offer"];

const emptyApplication = {
  company: "",
  role: "",
  status: "Saved",
  deadline: "",
  link: "",
  notes: "",
};

const seedApplications = [
  {
    id: "sample-1",
    company: "BrightPath Analytics",
    role: "Data Analyst Intern",
    status: "Interview",
    deadline: "2026-06-05",
    link: "https://example.com",
    notes: "Practice SQL joins and dashboard storytelling.",
  },
  {
    id: "sample-2",
    company: "Northstar Systems",
    role: "IT Support Intern",
    status: "Applied",
    deadline: "2026-05-28",
    link: "https://example.com",
    notes: "Emphasize troubleshooting and clear documentation.",
  },
];

const keywordBank = [
  "React",
  "JavaScript",
  "SQL",
  "Excel",
  "dashboard",
  "data analysis",
  "troubleshooting",
  "documentation",
  "customer support",
  "workflow automation",
  "communication",
  "problem solving",
  "business requirements",
  "reporting",
  "user experience",
  "Git",
  "API",
  "database",
];

function loadApplications() {
  try {
    const saved = localStorage.getItem("internpilot-ai-applications");
    if (!saved) return seedApplications;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : seedApplications;
  } catch {
    return seedApplications;
  }
}

export default function App() {
  const [applications, setApplications] = useState(loadApplications);
  const [application, setApplication] = useState(emptyApplication);
  const [jobDescription, setJobDescription] = useState("");
  const [questionRole, setQuestionRole] = useState("Software Development Intern");

  useEffect(() => {
    localStorage.setItem(
      "internpilot-ai-applications",
      JSON.stringify(applications),
    );
  }, [applications]);

  const stats = useMemo(() => {
    const total = applications.length;
    const interviews = applications.filter((item) => item.status === "Interview").length;
    const pending = applications.filter((item) =>
      ["Saved", "Applied"].includes(item.status),
    ).length;
    const offers = applications.filter((item) => item.status === "Offer").length;
    return { total, interviews, pending, offers };
  }, [applications]);

  const recentApplication = applications[0];
  const smartSuggestions = useMemo(
    () => getSmartSuggestions(recentApplication, applications),
    [recentApplication, applications],
  );

  const keywordResults = useMemo(
    () => getKeywordResults(jobDescription),
    [jobDescription],
  );

  const interviewQuestions = useMemo(
    () => getInterviewQuestions(questionRole),
    [questionRole],
  );

  function addApplication(event) {
    event.preventDefault();
    if (!application.company.trim() || !application.role.trim()) return;

    setApplications((current) => [
      {
        id: crypto.randomUUID(),
        ...application,
        company: application.company.trim(),
        role: application.role.trim(),
        notes: application.notes.trim() || "No notes yet.",
      },
      ...current,
    ]);
    setApplication(emptyApplication);
    setQuestionRole(application.role.trim());
  }

  function updateStatus(id, status) {
    setApplications((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  }

  function resetData() {
    setApplications([]);
    setApplication(emptyApplication);
    setJobDescription("");
    localStorage.removeItem("internpilot-ai-applications");
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#0d0a14] text-white">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_12%_8%,rgba(244,114,182,0.2),transparent_30%),radial-gradient(circle_at_88%_0%,rgba(34,211,238,0.18),transparent_26%),linear-gradient(135deg,#0d0a14_0%,#151226_48%,#08070d_100%)]" />

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="glass-card mb-6 p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-200">
                InternPilot AI
              </p>
              <h1 className="mt-3 max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">
                A smarter cockpit for the internship search.
              </h1>
              <p className="mt-4 max-w-2xl leading-7 text-slate-300">
                Track applications, spot next steps, match resume keywords, and
                prep for interviews with AI-style guidance. No API key needed.
              </p>
            </div>
            <button
              type="button"
              onClick={resetData}
              className="premium-button rounded-2xl border border-pink-200/30 bg-pink-200/10 px-5 py-3 font-bold text-pink-100"
            >
              Clear / Reset Data
            </button>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Applications" value={stats.total} />
          <StatCard label="Interviews" value={stats.interviews} tone="cyan" />
          <StatCard label="Pending" value={stats.pending} />
          <StatCard label="Offers" value={stats.offers} tone="green" />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <ApplicationForm
            application={application}
            setApplication={setApplication}
            addApplication={addApplication}
          />
          <SmartPanel suggestions={smartSuggestions} recentApplication={recentApplication} />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <ApplicationTable applications={applications} updateStatus={updateStatus} />
          <ResumeMatcher
            jobDescription={jobDescription}
            setJobDescription={setJobDescription}
            keywordResults={keywordResults}
          />
        </section>

        <InterviewPrep
          role={questionRole}
          setRole={setQuestionRole}
          questions={interviewQuestions}
        />
      </section>
    </main>
  );
}

function StatCard({ label, value, tone = "pink" }) {
  const accent = tone === "cyan" ? "text-cyan-200" : tone === "green" ? "text-emerald-200" : "text-pink-200";

  return (
    <div className="glass-card p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20">
      <p className="text-sm font-semibold text-slate-400">{label}</p>
      <p className={`mt-3 text-4xl font-black ${accent}`}>{value}</p>
    </div>
  );
}

function ApplicationForm({ application, setApplication, addApplication }) {
  return (
    <form onSubmit={addApplication} className="glass-card p-5 sm:p-6">
      <SectionHeading eyebrow="Tracker" title="Add internship application" />

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Input
          label="Company name"
          value={application.company}
          onChange={(value) => setApplication({ ...application, company: value })}
          placeholder="Acme Analytics"
        />
        <Input
          label="Role title"
          value={application.role}
          onChange={(value) => setApplication({ ...application, role: value })}
          placeholder="Software Intern"
        />
        <label className="grid gap-2">
          <span className="form-label">Status</span>
          <select
            value={application.status}
            onChange={(event) =>
              setApplication({ ...application, status: event.target.value })
            }
            className="form-input"
          >
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <Input
          label="Deadline"
          type="date"
          value={application.deadline}
          onChange={(value) => setApplication({ ...application, deadline: value })}
        />
        <div className="sm:col-span-2">
          <Input
            label="Job link"
            value={application.link}
            onChange={(value) => setApplication({ ...application, link: value })}
            placeholder="https://company.com/careers/internship"
          />
        </div>
        <label className="grid gap-2 sm:col-span-2">
          <span className="form-label">Notes</span>
          <textarea
            value={application.notes}
            onChange={(event) =>
              setApplication({ ...application, notes: event.target.value })
            }
            placeholder="Recruiter name, role requirements, follow-up ideas..."
            className="form-input min-h-28 resize-y"
          />
        </label>
      </div>

      <button
        type="submit"
        className="premium-button mt-5 w-full rounded-2xl bg-gradient-to-r from-pink-200 to-cyan-200 px-5 py-3 font-black text-slate-950 shadow-lg shadow-pink-950/30"
      >
        Add Application
      </button>
    </form>
  );
}

function SmartPanel({ suggestions, recentApplication }) {
  return (
    <div className="glass-card p-5 sm:p-6">
      <SectionHeading eyebrow="Mock AI Coach" title="Smart next-step suggestions" />
      <p className="mt-3 text-sm leading-6 text-slate-400">
        Personalized guidance generated from your latest application status.
      </p>

      <div className="mt-5 rounded-3xl border border-cyan-200/20 bg-cyan-200/10 p-5">
        <p className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-100">
          Focus now
        </p>
        <h3 className="mt-3 text-2xl font-black text-white">
          {recentApplication
            ? `${recentApplication.role} at ${recentApplication.company}`
            : "Add your first application"}
        </h3>
      </div>

      <div className="mt-5 grid gap-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion}
            className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-sm leading-6 text-slate-200 transition duration-300 hover:border-cyan-200/30 hover:bg-white/[0.08]"
          >
            {suggestion}
          </div>
        ))}
      </div>
    </div>
  );
}

function ApplicationTable({ applications, updateStatus }) {
  return (
    <div className="glass-card overflow-hidden p-5 sm:p-6">
      <SectionHeading eyebrow="Pipeline" title="Application tracker" />

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-slate-400">
            <tr className="border-b border-white/10">
              <th className="py-3 pr-4">Company</th>
              <th className="py-3 pr-4">Role</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Deadline</th>
              <th className="py-3 pr-4">Notes</th>
              <th className="py-3">Link</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((item) => (
              <tr key={item.id} className="border-b border-white/5 align-top">
                <td className="py-4 pr-4 font-bold text-white">{item.company}</td>
                <td className="py-4 pr-4 text-slate-300">{item.role}</td>
                <td className="py-4 pr-4">
                  <select
                    value={item.status}
                    onChange={(event) => updateStatus(item.id, event.target.value)}
                    className="rounded-xl border border-white/10 bg-[#171224] px-3 py-2 text-slate-100 outline-none"
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </td>
                <td className="py-4 pr-4 text-slate-300">
                  {item.deadline || "No deadline"}
                </td>
                <td className="max-w-xs py-4 pr-4 text-slate-400">{item.notes}</td>
                <td className="py-4">
                  {item.link ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-cyan-200 hover:text-pink-200"
                    >
                      Open
                    </a>
                  ) : (
                    <span className="text-slate-600">None</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {applications.length === 0 && (
          <p className="py-8 text-center text-slate-400">
            No applications yet. Add one above to start the cockpit.
          </p>
        )}
      </div>
    </div>
  );
}

function ResumeMatcher({ jobDescription, setJobDescription, keywordResults }) {
  return (
    <div className="glass-card p-5 sm:p-6">
      <SectionHeading eyebrow="Resume Match" title="Keyword matcher" />
      <textarea
        value={jobDescription}
        onChange={(event) => setJobDescription(event.target.value)}
        placeholder="Paste a job description here to generate suggested resume keywords..."
        className="form-input mt-5 min-h-44 resize-y"
      />

      <div className="mt-5 rounded-3xl border border-white/10 bg-black/20 p-5">
        <div className="flex items-center justify-between gap-4">
          <p className="font-bold text-slate-300">Mock match score</p>
          <p className="text-3xl font-black text-pink-200">
            {keywordResults.score}%
          </p>
        </div>
        <div className="mt-4 h-3 rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-200 to-cyan-200"
            style={{ width: `${keywordResults.score}%` }}
          />
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-100">
          Suggested keywords
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {keywordResults.keywords.map((keyword) => (
            <span
              key={keyword}
              className="rounded-full bg-pink-200/10 px-3 py-1.5 text-xs font-semibold text-pink-100"
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function InterviewPrep({ role, setRole, questions }) {
  return (
    <section className="glass-card mt-6 p-5 sm:p-6">
      <div className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
        <div>
          <SectionHeading eyebrow="Interview Prep" title="Mock question generator" />
          <label className="mt-5 grid gap-2">
            <span className="form-label">Role title</span>
            <input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="form-input"
              placeholder="Data Analyst Intern"
            />
          </label>
        </div>

        <div className="grid gap-3">
          {questions.map((question) => (
            <div
              key={question}
              className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 leading-7 text-slate-200 transition duration-300 hover:-translate-y-0.5 hover:border-pink-200/30"
            >
              {question}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title }) {
  return (
    <div>
      <p className="text-sm font-bold uppercase tracking-[0.22em] text-pink-200">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-black text-white">{title}</h2>
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="grid gap-2">
      <span className="form-label">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="form-input"
      />
    </label>
  );
}

function getSmartSuggestions(application, applications) {
  if (!application) {
    return [
      "Add your first internship application, then InternPilot will suggest the next best action.",
      "Start with roles that match your current projects so your portfolio and resume tell the same story.",
      "Keep notes specific: recruiter names, required skills, follow-up dates, and interview topics.",
    ];
  }

  const adviceByStatus = {
    Saved: [
      "Tailor your resume summary to mirror the role title before applying.",
      "Pull three keywords from the job post and add them naturally to your project bullets.",
      "Set a 24-hour deadline to move this from saved to applied.",
    ],
    Applied: [
      "Draft a short follow-up message now so it is ready in three to five business days.",
      "Review the role requirements and prepare one story that proves you can learn quickly.",
      "Add the company to a weekly check-in list so this application does not disappear into the void.",
    ],
    Interview: [
      "Prepare one technical story, one teamwork story, and one learning-fast story.",
      "Practice explaining your portfolio project in under 60 seconds.",
      "Write two thoughtful questions about the team, tools, or internship expectations.",
    ],
    Rejected: [
      "Log one lesson from this application and reuse the strongest parts for the next one.",
      "Look for similar roles with clearer alignment to your projects and current skills.",
      "Keep the company in a future list if the role was close but timing was not right.",
    ],
    Offer: [
      "Compare responsibilities, mentorship, learning opportunities, and commute or remote expectations.",
      "Prepare a polite thank-you message and confirm decision timelines.",
      "Save the job description so you can plan what to learn before day one.",
    ],
  };

  const volumeTip =
    applications.length < 5
      ? "Your pipeline is still small. Aim for a steady weekly application rhythm."
      : "Your pipeline has momentum. Prioritize follow-ups and interview prep over random applying.";

  return [...adviceByStatus[application.status], volumeTip];
}

function getKeywordResults(jobDescription) {
  const lowerText = jobDescription.toLowerCase();
  const matched = keywordBank.filter((keyword) =>
    lowerText.includes(keyword.toLowerCase()),
  );
  const fallback = [
    "communication",
    "problem solving",
    "documentation",
    "SQL",
    "dashboard",
    "user experience",
  ];
  const missing = keywordBank.filter((keyword) => !matched.includes(keyword));
  const keywords = jobDescription.trim()
    ? [...matched, ...missing].slice(0, 8)
    : fallback;
  const score = jobDescription.trim()
    ? Math.min(96, Math.max(38, 42 + matched.length * 7))
    : 0;

  return { keywords, score };
}

function getInterviewQuestions(role) {
  const title = role.trim() || "this internship";
  return [
    `Tell me about a project that makes you a strong fit for ${title}.`,
    `How would you approach learning a tool or process you have never used before?`,
    `Describe a time you organized messy information into something clearer.`,
    `What would you do in your first week to understand the team and contribute quickly?`,
    `How do you explain technical work to someone who is not technical?`,
  ];
}
