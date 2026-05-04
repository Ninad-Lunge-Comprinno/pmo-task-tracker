import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/http.js";
import { StatCard } from "../components/StatCard.jsx";
import { getLoadPercent, getLoadTone, getOwnerLoad } from "../utils/bandwidth.js";

const today = new Date("2026-04-29T00:00:00Z");

const getActions = (projects) =>
  projects.flatMap((project) =>
    project.actions.map((action) => ({
      ...action,
      project: project.name,
      projectStatus: project.status,
    })),
  );

const isOverdue = (date) => date && new Date(date) < today;

export const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiRequest("/api/projects"), apiRequest("/api/team-members")])
      .then(([projectPayload, memberPayload]) => {
        setProjects(projectPayload.data);
        setTeamMembers(memberPayload.data);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  const actions = useMemo(() => getActions(projects), [projects]);
  const ownerLoad = useMemo(() => getOwnerLoad(projects, teamMembers), [projects, teamMembers]);

  const statusCounts = projects.reduce(
    (acc, project) => {
      acc[project.status] += 1;
      return acc;
    },
    { "on-track": 0, "at-risk": 0, blocked: 0, waiting: 0 },
  );

  if (error) return <p className="error-text">{error}</p>;

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Portfolio overview</p>
          <h2>Dashboard</h2>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard label="Active projects" value={projects.length} />
        <StatCard label="Open actions" value={actions.length} />
        <StatCard label="Overdue actions" value={actions.filter((action) => isOverdue(action.dueDate)).length} tone="hot" />
        <StatCard label="Needs escalation" value={projects.filter((project) => ["blocked", "at-risk"].includes(project.status)).length} tone="warm" />
      </div>

      <div className="dashboard-grid">
        <article className="panel">
          <h3>Status mix</h3>
          <div className="status-grid">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div className={`status-tile ${status}`} key={status}>
                <strong>{count}</strong>
                <span>{status.replace("-", " ")}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <h3>Bandwidth</h3>
          <div className="load-list">
            {ownerLoad.map(({ member, count }) => {
              const loadPercent = getLoadPercent(count, member.capacity);
              const loadTone = getLoadTone(count, member.capacity);

              return (
                <div className="load-row" key={member._id}>
                  <div className="load-copy">
                    <span>{member.name}</span>
                    <strong>
                      {count}/{member.capacity} actions
                    </strong>
                  </div>
                  <div className="load-bar" aria-label={`${member.name} load is ${loadPercent}%`}>
                    <div className={`load-fill ${loadTone}`} style={{ width: `${loadPercent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel wide">
          <h3>Attention queue</h3>
          <div className="attention-list">
            {actions
              .filter((action) => isOverdue(action.dueDate) || ["blocked", "at-risk"].includes(action.projectStatus))
              .slice(0, 8)
              .map((action) => (
                <div className="attention-item" key={`${action.project}-${action.text}`}>
                  <strong>{action.project}</strong>
                  <span>{action.text}</span>
                </div>
              ))}
          </div>
        </article>
      </div>
    </section>
  );
};
