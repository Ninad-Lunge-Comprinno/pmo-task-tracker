import { useState } from "react";

const emptyAction = {
  text: "",
  owners: [],
  externalOwners: "",
  dueDate: "",
  progress: "",
  status: "open",
};

const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

export const ProjectForm = ({ initialProject, teamMembers, onSubmit, onCancel }) => {
  const [form, setForm] = useState(() => ({
    name: initialProject?.name || "",
    category: initialProject?.category || "ongoing",
    status: initialProject?.status || "on-track",
    description: initialProject?.description || "",
    actions:
      initialProject?.actions?.map((action) => ({
        text: action.text,
        owners: action.owners?.map((owner) => owner._id || owner) || [],
        externalOwners: action.externalOwners?.join(", ") || "",
        dueDate: toDateInput(action.dueDate),
        progress: action.progress ?? "",
        status: action.status || "open",
      })) || [emptyAction],
  }));

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const updateAction = (index, field, value) => {
    setForm((current) => ({
      ...current,
      actions: current.actions.map((action, actionIndex) =>
        actionIndex === index ? { ...action, [field]: value } : action,
      ),
    }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSubmit({
      ...form,
      actions: form.actions
        .filter((action) => action.text.trim())
        .map((action) => ({
          ...action,
          dueDate: action.dueDate ? new Date(`${action.dueDate}T00:00:00Z`).toISOString() : "",
          externalOwners: action.externalOwners
            .split(",")
            .map((owner) => owner.trim())
            .filter(Boolean),
        })),
    });
  };

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-grid">
        <label>
          Project name
          <input value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
        </label>
        <label>
          Category
          <select value={form.category} onChange={(event) => updateField("category", event.target.value)}>
            <option value="ongoing">Ongoing</option>
            <option value="presales">Presales</option>
          </select>
        </label>
        <label>
          Status
          <select value={form.status} onChange={(event) => updateField("status", event.target.value)}>
            <option value="on-track">On track</option>
            <option value="at-risk">At risk</option>
            <option value="blocked">Blocked</option>
            <option value="waiting">Waiting</option>
          </select>
        </label>
      </div>
      <label>
        Description
        <textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} />
      </label>

      <div className="section-title">
        <h3>Actions</h3>
        <button type="button" onClick={() => updateField("actions", [...form.actions, emptyAction])}>
          Add action
        </button>
      </div>

      {form.actions.map((action, index) => (
        <div className="action-editor" key={index}>
          <label>
            Action
            <input value={action.text} onChange={(event) => updateAction(index, "text", event.target.value)} />
          </label>
          <div className="form-grid">
            <label>
              Owners
              <select
                multiple
                value={action.owners}
                onChange={(event) =>
                  updateAction(
                    index,
                    "owners",
                    Array.from(event.target.selectedOptions).map((option) => option.value),
                  )
                }
              >
                {teamMembers.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              External owners
              <input
                placeholder="Customer, Client team"
                value={action.externalOwners}
                onChange={(event) => updateAction(index, "externalOwners", event.target.value)}
              />
            </label>
            <label>
              Due date
              <input
                type="date"
                value={action.dueDate}
                onChange={(event) => updateAction(index, "dueDate", event.target.value)}
              />
            </label>
            <label>
              Progress %
              <input
                type="number"
                min="0"
                max="100"
                value={action.progress}
                onChange={(event) => updateAction(index, "progress", event.target.value)}
              />
            </label>
          </div>
        </div>
      ))}

      <div className="button-row">
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit">Save project</button>
      </div>
    </form>
  );
};
