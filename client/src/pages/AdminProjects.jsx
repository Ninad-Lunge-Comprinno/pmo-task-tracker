import { useEffect, useState } from "react";
import { apiRequest } from "../api/http.js";
import { ProjectForm } from "../components/ProjectForm.jsx";

export const AdminProjects = () => {
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    const [projectPayload, memberPayload] = await Promise.all([
      apiRequest("/api/projects"),
      apiRequest("/api/team-members"),
    ]);
    setProjects(projectPayload.data);
    setTeamMembers(memberPayload.data);
  };

  useEffect(() => {
    load().catch((requestError) => setError(requestError.message));
  }, []);

  const saveProject = async (payload) => {
    const path = editingProject ? `/api/projects/${editingProject._id}` : "/api/projects";
    const method = editingProject ? "PUT" : "POST";

    await apiRequest(path, {
      method,
      body: JSON.stringify(payload),
    });

    setShowForm(false);
    setEditingProject(null);
    await load();
  };

  const deleteProject = async (project) => {
    if (!window.confirm(`Delete ${project.name}?`)) return;
    await apiRequest(`/api/projects/${project._id}`, { method: "DELETE" });
    await load();
  };

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Projects & actions</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setShowForm(true);
          }}
        >
          New project
        </button>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {showForm ? (
        <ProjectForm
          initialProject={editingProject}
          teamMembers={teamMembers}
          onSubmit={saveProject}
          onCancel={() => setShowForm(false)}
        />
      ) : null}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Project</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project._id}>
                <td>{project.name}</td>
                <td>{project.category}</td>
                <td>
                  <span className={`badge ${project.status}`}>{project.status}</span>
                </td>
                <td>{project.actions.length}</td>
                <td className="table-actions">
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      setEditingProject(project);
                      setShowForm(true);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="danger" onClick={() => deleteProject(project)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
