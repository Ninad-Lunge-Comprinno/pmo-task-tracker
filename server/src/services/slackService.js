import { env } from "../config/env.js";
import { ApiError } from "../utils/apiError.js";

const formatDue = (date) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
  }).format(date);

const formatOwner = (owner) => {
  if (!owner) return "";
  return owner.slackId ? `<@${owner.slackId}>` : `@${owner.name}`;
};

const formatProject = (project, index) => {
  const actions = project.actions
    .map((action, actionIndex) => {
      const owners = [...action.owners.map(formatOwner), ...action.externalOwners.map((owner) => `@${owner}`)]
        .filter(Boolean)
        .join(" ");
      const due = action.dueDate ? ` ETA ${formatDue(action.dueDate)}` : "";
      const progress = Number.isFinite(action.progress) ? ` (${action.progress}% complete)` : "";

      return `    ${String.fromCharCode(97 + actionIndex)}. ${action.text}${progress}${due} ${owners}`.trimEnd();
    })
    .join("\n");

  return `${index + 1}. ${project.name}:\n${actions}`;
};

export const buildSlackStandupMessage = (projects) => {
  const ongoing = projects.filter((project) => project.category === "ongoing");
  const presales = projects.filter((project) => project.category === "presales");

  return [
    "*Ongoing Projects:*",
    ...ongoing.map(formatProject),
    "",
    "*Presales:*",
    ...presales.map((project) =>
      project.actions
        .map((action) => {
          const owners = [...action.owners.map(formatOwner), ...action.externalOwners.map((owner) => `@${owner}`)]
            .filter(Boolean)
            .join(" ");
          return `${project.name} - ${action.text} ${owners}`.trimEnd();
        })
        .join("\n"),
    ),
  ].join("\n");
};

export const sendSlackMessage = async (text) => {
  if (!env.slackWebhookUrl) {
    throw new ApiError(500, "Missing SLACK_WEBHOOK_URL");
  }

  const response = await fetch(env.slackWebhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  const body = await response.text();

  if (!response.ok) {
    throw new ApiError(502, `Slack returned ${response.status}: ${body || response.statusText}`);
  }

  return body;
};
