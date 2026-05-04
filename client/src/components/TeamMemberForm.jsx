import { useState } from "react";

export const TeamMemberForm = ({ initialMember, onSubmit, onCancel }) => {
  const [form, setForm] = useState(() => ({
    name: initialMember?.name || "",
    email: initialMember?.email || "",
    role: initialMember?.role || "Contributor",
    capacity: initialMember?.capacity || 5,
    slackId: initialMember?.slackId || "",
    active: initialMember?.active ?? true,
  }));

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSubmit({ ...form, capacity: Number(form.capacity) });
  };

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-grid">
        <label>
          Name
          <input value={form.name} onChange={(event) => updateField("name", event.target.value)} required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={(event) => updateField("email", event.target.value)} />
        </label>
        <label>
          Role
          <input value={form.role} onChange={(event) => updateField("role", event.target.value)} />
        </label>
        <label>
          Capacity
          <input
            type="number"
            min="1"
            max="20"
            value={form.capacity}
            onChange={(event) => updateField("capacity", event.target.value)}
          />
        </label>
        <label>
          Slack member ID
          <input
            placeholder="U06ABC12345"
            value={form.slackId}
            onChange={(event) => updateField("slackId", event.target.value)}
          />
        </label>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(event) => updateField("active", event.target.checked)}
          />
          Active
        </label>
      </div>
      <div className="button-row">
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit">Save member</button>
      </div>
    </form>
  );
};
