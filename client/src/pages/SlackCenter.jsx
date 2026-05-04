import { useEffect, useState } from "react";
import { apiRequest } from "../api/http.js";

export const SlackCenter = () => {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const loadPreview = async () => {
    const payload = await apiRequest("/api/slack/preview");
    setMessage(payload.text);
  };

  useEffect(() => {
    loadPreview().catch((error) => setStatus(error.message));
  }, []);

  const send = async () => {
    setLoading(true);
    setStatus("");

    try {
      const payload = await apiRequest("/api/slack/send", { method: "POST" });
      setMessage(payload.text);
      setStatus("Sent to Slack.");
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Broadcast</p>
          <h2>Slack standup message</h2>
        </div>
        <button type="button" onClick={send} disabled={loading}>
          {loading ? "Sending..." : "Send to Slack"}
        </button>
      </div>
      {status ? <p className="status-text">{status}</p> : null}
      <textarea className="preview-box" value={message} onChange={(event) => setMessage(event.target.value)} />
      <p className="helper-text">
        Preview is generated from current project/action records. User tags work when team members have Slack member IDs.
      </p>
    </section>
  );
};
