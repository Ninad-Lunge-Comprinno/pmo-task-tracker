import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/http.js";
import { TeamMemberForm } from "../components/TeamMemberForm.jsx";
import { getLoadPercent, getLoadTone, getOwnerLoad } from "../utils/bandwidth.js";

export const AdminTeam = () => {
  const [members, setMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [editingMember, setEditingMember] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const [memberPayload, projectPayload] = await Promise.all([
      apiRequest("/api/team-members"),
      apiRequest("/api/projects"),
    ]);
    setMembers(memberPayload.data);
    setProjects(projectPayload.data);
  };

  useEffect(() => {
    load().catch((requestError) => setError(requestError.message));
  }, []);

  const saveMember = async (payload) => {
    const path = editingMember ? `/api/team-members/${editingMember._id}` : "/api/team-members";
    const method = editingMember ? "PUT" : "POST";

    await apiRequest(path, {
      method,
      body: JSON.stringify(payload),
    });

    setShowForm(false);
    setEditingMember(null);
    await load();
  };

  const deleteMember = async (member) => {
    if (!window.confirm(`Delete ${member.name}? Existing project action references may need cleanup.`)) return;
    await apiRequest(`/api/team-members/${member._id}`, { method: "DELETE" });
    await load();
  };

  const memberLoadById = useMemo(() => {
    const load = getOwnerLoad(projects, members);
    return new Map(load.map((entry) => [entry.member._id, entry.count]));
  }, [members, projects]);

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Team bandwidth</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingMember(null);
            setShowForm(true);
          }}
        >
          New member
        </button>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {showForm ? (
        <TeamMemberForm
          initialMember={editingMember}
          onSubmit={saveMember}
          onCancel={() => setShowForm(false)}
        />
      ) : null}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Bandwidth</th>
              <th>Slack ID</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const count = memberLoadById.get(member._id) || 0;
              const loadPercent = getLoadPercent(count, member.capacity);
              const loadTone = getLoadTone(count, member.capacity);

              return (
                <tr key={member._id}>
                  <td>{member.name}</td>
                  <td>{member.role}</td>
                  <td>
                    <div className="table-load">
                      <span>
                        {count}/{member.capacity} actions
                      </span>
                      <div className="load-bar compact" aria-label={`${member.name} load is ${loadPercent}%`}>
                        <div className={`load-fill ${loadTone}`} style={{ width: `${loadPercent}%` }} />
                      </div>
                    </div>
                  </td>
                  <td>{member.slackId || "Not mapped"}</td>
                  <td>{member.active ? "Active" : "Inactive"}</td>
                  <td className="table-actions">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        setEditingMember(member);
                        setShowForm(true);
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="danger" onClick={() => deleteMember(member)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
