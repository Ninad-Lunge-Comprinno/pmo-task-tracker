const today = new Date("2026-04-29T00:00:00Z");

const projects = [
  {
    name: "Bobble",
    category: "Ongoing",
    status: "at-risk",
    actions: [
      {
        text: "Check with Rahul and close the pending dependency.",
        owners: ["Suraj Lokre"],
      },
    ],
  },
  {
    name: "Loyalty Rewards",
    category: "Ongoing",
    status: "at-risk",
    actions: [
      {
        text: "Migrate UAT services. Current progress: 12 of 34 completed.",
        owners: ["Delivery team"],
        progress: "35%",
      },
      {
        text: "Complete AD integration with the LR team.",
        owners: ["Saqib"],
      },
      {
        text: "Check Tevico pricing with Suraj.",
        owners: ["Pratibha", "Suraj Lokre"],
      },
    ],
  },
  {
    name: "Cash Invoice",
    category: "Ongoing",
    status: "at-risk",
    actions: [
      {
        text: "Crowdstrike is in process with the team.",
        owners: ["Security team"],
        due: "2026-04-29",
      },
      {
        text: "Check Datadog license availability.",
        owners: ["Suraj Lokre"],
      },
    ],
  },
  {
    name: "Patseer",
    category: "Ongoing",
    status: "waiting",
    actions: [
      {
        text: "Customer to add more services. Current progress: 23 completed.",
        owners: ["Customer"],
      },
      {
        text: "Follow up for awaited server list.",
        owners: ["Pratibha"],
      },
    ],
  },
  {
    name: "miniOrange",
    category: "Ongoing",
    status: "waiting",
    actions: [
      {
        text: "Next set of instances to be migrated.",
        owners: ["Customer"],
      },
      {
        text: "Testing validation from client team.",
        owners: ["Client team"],
        due: "2026-04-24",
      },
    ],
  },
  {
    name: "Docustack",
    category: "Ongoing",
    status: "blocked",
    actions: [
      {
        text: "Customer is awaiting credit resolution before moving ahead.",
        owners: ["Seema Sharma"],
      },
    ],
  },
  {
    name: "Vaani Research",
    category: "Ongoing",
    status: "at-risk",
    actions: [
      {
        text: "Customer to validate the setup and revert.",
        owners: ["Customer"],
        due: "2026-04-27",
      },
      {
        text: "Create KT document.",
        owners: ["Sparsh"],
      },
    ],
  },
  {
    name: "Motadata",
    category: "Ongoing",
    status: "at-risk",
    actions: [
      {
        text: "Check bill waiver with Suraj.",
        owners: ["Saqib", "Sandeep Santhosh"],
      },
    ],
  },
  {
    name: "Portkey",
    category: "Ongoing",
    status: "on-track",
    actions: [
      {
        text: "Complete report and share WAFR.",
        owners: ["Saqib"],
        due: "2026-04-30",
      },
    ],
  },
  {
    name: "IoT Core",
    category: "Ongoing",
    status: "on-track",
    actions: [
      {
        text: "Complete SDP next action.",
        owners: ["Saqib"],
      },
    ],
  },
  {
    name: "Network Template",
    category: "Ongoing",
    status: "on-track",
    actions: [
      {
        text: "Drive template completion with assigned owners.",
        owners: ["Saqib", "Khushi Kalantri", "Akanksha Shendkar"],
        due: "2026-04-30",
      },
    ],
  },
  {
    name: "Elision Tech TCO",
    category: "Presales",
    status: "at-risk",
    actions: [
      {
        text: "Follow up with Suraj on next actions.",
        owners: ["Harshal Choudhary", "Suraj Lokre"],
      },
    ],
  },
  {
    name: "DigyTech",
    category: "Presales",
    status: "on-track",
    actions: [
      {
        text: "Review cost estimate.",
        owners: ["Zuhair Wani"],
      },
    ],
  },
];

const projectList = document.querySelector("#projectList");
const bandwidthList = document.querySelector("#bandwidthList");
const statusDonut = document.querySelector("#statusDonut");
const statusLegend = document.querySelector("#statusLegend");
const etaRadar = document.querySelector("#etaRadar");
const ownerHeatmap = document.querySelector("#ownerHeatmap");
const attentionQueue = document.querySelector("#attentionQueue");
const summaryText = document.querySelector("#summaryText");
const copySummary = document.querySelector("#copySummary");
const sendSlack = document.querySelector("#sendSlack");
const slackStatus = document.querySelector("#slackStatus");
const searchInput = document.querySelector("#searchInput");
const statusFilter = document.querySelector("#statusFilter");
const resetFilters = document.querySelector("#resetFilters");

const statusMeta = {
  "on-track": { label: "On track", color: "var(--moss)" },
  "at-risk": { label: "At risk", color: "var(--gold)" },
  blocked: { label: "Blocked", color: "var(--clay)" },
  waiting: { label: "Waiting", color: "var(--sky)" },
};

const ignoredOwners = ["Customer", "Client team", "Delivery team", "Security team"];

const slackUserIds = {
  // Replace these placeholder values with real Slack member IDs like U06ABC12345.
  // Slack only notifies users when mentions are sent as <@USER_ID>, not @Display Name.
  "Akanksha Shendkar": "U09GCMKDE5V",
  "Harshal Choudhary": "U07L72SB02X",
  "Khushi Kalantri": "U08F16QQ69F",
  Pratibha: "U01TF5HUE04",
  Saqib: "U027FFQR5LY",
  "Sandeep Santhosh": "U07QLN46G3Z",
  "Seema Sharma": "U03MBDAUSGG",
  Sparsh: "U08DYFU3U91",
  "Suraj Lokre": "U0596LNSCJX",
  "Zuhair Wani": "U08F16QRB25",
  Ninad: "U08F16QRB25"
};

const formatDue = (date) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
  }).format(new Date(`${date}T00:00:00Z`));

const isDueThisWeek = (date) => {
  if (!date) return false;
  const dueDate = new Date(`${date}T00:00:00Z`);
  const daysAway = (dueDate - today) / 86_400_000;
  return daysAway >= 0 && daysAway <= 7;
};

const isOverdue = (date) => date && new Date(`${date}T00:00:00Z`) < today;

const daysUntil = (date) => {
  if (!date) return null;
  return Math.ceil((new Date(`${date}T00:00:00Z`) - today) / 86_400_000);
};

const normalize = (value) => value.toLowerCase().trim();

const formatSlackOwner = (owner) => {
  const slackId = slackUserIds[owner];
  return slackId ? `<@${slackId}>` : `@${owner}`;
};

const getActions = () =>
  projects.flatMap((project) =>
    project.actions.map((action) => ({
      ...action,
      project: project.name,
      projectStatus: project.status,
    })),
  );

const getOwnerCounts = () => {
  const ownerMap = new Map();

  projects.forEach((project) => {
    project.actions.forEach((action) => {
      action.owners.forEach((owner) => {
        if (ignoredOwners.includes(owner)) return;
        ownerMap.set(owner, (ownerMap.get(owner) || 0) + 1);
      });
    });
  });

  return [...ownerMap.entries()].sort((a, b) => b[1] - a[1]);
};

const getFilteredProjects = () => {
  const query = normalize(searchInput.value);
  const status = statusFilter.value;

  return projects.filter((project) => {
    const matchesStatus = status === "all" || project.status === status;
    const searchable = [
      project.name,
      project.category,
      project.status,
      ...project.actions.flatMap((action) => [action.text, ...action.owners]),
    ]
      .join(" ")
      .toLowerCase();

    return matchesStatus && searchable.includes(query);
  });
};

const renderMetrics = () => {
  const actionCount = projects.reduce((sum, project) => sum + project.actions.length, 0);
  const dueSoon = projects.flatMap((project) => project.actions).filter((action) => isDueThisWeek(action.due)).length;
  const blocked = projects.filter((project) => project.status === "blocked" || project.status === "at-risk").length;

  document.querySelector("#metricProjects").textContent = projects.length;
  document.querySelector("#metricActions").textContent = actionCount;
  document.querySelector("#metricDueSoon").textContent = dueSoon;
  document.querySelector("#metricBlocked").textContent = blocked;
};

const renderProjects = () => {
  const filteredProjects = getFilteredProjects();

  if (!filteredProjects.length) {
    projectList.innerHTML = '<p class="empty">No projects match this view. Try clearing the filters.</p>';
    return;
  }

  projectList.innerHTML = filteredProjects
    .map(
      (project, index) => `
        <article class="project-card" style="animation-delay: ${index * 35}ms">
          <div class="project-top">
            <div class="project-title">
              <h3>${project.name}</h3>
              <span class="category">${project.category}</span>
            </div>
            <span class="status ${project.status}">${project.status.replace("-", " ")}</span>
          </div>
          <ul class="action-list">
            ${project.actions
              .map(
                (action) => `
                  <li class="action-item">
                    <p>${action.text}</p>
                    <div class="meta-row">
                      ${action.owners.map((owner) => `<span class="pill">@${owner}</span>`).join("")}
                      ${action.due ? `<span class="pill due">${isOverdue(action.due) ? "Overdue" : "ETA"} ${formatDue(action.due)}</span>` : ""}
                      ${action.progress ? `<span class="pill">${action.progress} complete</span>` : ""}
                    </div>
                  </li>
                `,
              )
              .join("")}
          </ul>
        </article>
      `,
    )
    .join("");
};

const renderBandwidth = () => {
  const owners = getOwnerCounts();
  const maxLoad = Math.max(...owners.map(([, count]) => count));

  bandwidthList.innerHTML = owners
    .map(([owner, count]) => {
      const load = Math.round((count / maxLoad) * 100);
      const label = count >= 5 ? "Heavy" : count >= 3 ? "Moderate" : "Light";

      return `
        <article class="person">
          <div class="person-top">
            <strong>${owner}</strong>
            <span>${count} actions · ${label}</span>
          </div>
          <div class="bar" aria-hidden="true">
            <div class="bar-fill" style="width: ${load}%"></div>
          </div>
        </article>
      `;
    })
    .join("");
};

const renderStatusMix = () => {
  const counts = projects.reduce(
    (acc, project) => {
      acc[project.status] += 1;
      return acc;
    },
    { "on-track": 0, "at-risk": 0, blocked: 0, waiting: 0 },
  );

  let start = 0;
  const gradient = Object.entries(counts)
    .map(([status, count]) => {
      const end = start + (count / projects.length) * 100;
      const segment = `${statusMeta[status].color} ${start}% ${end}%`;
      start = end;
      return segment;
    })
    .join(", ");

  statusDonut.style.background = `conic-gradient(${gradient})`;
  statusDonut.dataset.total = projects.length;
  statusLegend.innerHTML = Object.entries(counts)
    .map(
      ([status, count]) => `
        <div class="legend-item">
          <span class="legend-label">
            <span class="swatch" style="background: ${statusMeta[status].color}"></span>
            ${statusMeta[status].label}
          </span>
          <span class="legend-count">${count}</span>
        </div>
      `,
    )
    .join("");
};

const renderEtaRadar = () => {
  const actions = getActions();
  const buckets = [
    { label: "Overdue", count: actions.filter((action) => isOverdue(action.due)).length, tone: "hot" },
    { label: "Due today", count: actions.filter((action) => daysUntil(action.due) === 0).length, tone: "warm" },
    { label: "Next 7 days", count: actions.filter((action) => isDueThisWeek(action.due)).length, tone: "" },
    { label: "No ETA", count: actions.filter((action) => !action.due).length, tone: "" },
  ];
  const max = Math.max(...buckets.map((bucket) => bucket.count), 1);

  etaRadar.innerHTML = buckets
    .map(
      (bucket) => `
        <article class="eta-item">
          <div class="eta-top">
            <strong>${bucket.label}</strong>
            <span class="eta-count">${bucket.count} actions</span>
          </div>
          <div class="eta-track">
            <div class="eta-fill ${bucket.tone}" style="width: ${(bucket.count / max) * 100}%"></div>
          </div>
        </article>
      `,
    )
    .join("");
};

const renderOwnerHeatmap = () => {
  const owners = getOwnerCounts();
  const maxLoad = Math.max(...owners.map(([, count]) => count), 1);

  ownerHeatmap.innerHTML = owners
    .slice(0, 9)
    .map(([owner, count]) => {
      const intensity = 0.1 + (count / maxLoad) * 0.46;
      return `
        <article class="heat-cell" style="background: rgba(200, 111, 67, ${intensity})">
          <strong>${owner}</strong>
          <span>${count} open actions</span>
        </article>
      `;
    })
    .join("");
};

const getAttentionItems = () =>
  getActions()
    .filter((action) => isOverdue(action.due) || action.projectStatus === "blocked" || action.projectStatus === "at-risk")
    .sort((a, b) => {
      const priority = { blocked: 0, "at-risk": 1, waiting: 2, "on-track": 3 };
      return priority[a.projectStatus] - priority[b.projectStatus];
    })
    .slice(0, 5);

const renderAttentionQueue = () => {
  const items = getAttentionItems();

  attentionQueue.innerHTML = items
    .map(
      (action) => `
        <article class="attention-item">
          <strong>${action.project}</strong>
          <span>${action.text}</span>
          <div class="meta-row">
            ${action.owners.map((owner) => `<span class="pill">@${owner}</span>`).join("")}
            ${action.due ? `<span class="pill due">${isOverdue(action.due) ? "Overdue" : "ETA"} ${formatDue(action.due)}</span>` : ""}
          </div>
        </article>
      `,
    )
    .join("");
};

const renderDailySummary = () => {
  const overdue = getActions().filter((action) => isOverdue(action.due));
  const blockedProjects = projects.filter((project) => project.status === "blocked");
  const heavyOwners = getOwnerCounts()
    .filter(([, count]) => count >= 3)
    .map(([owner, count]) => `${owner} (${count})`);

  summaryText.value = [
    `Daily PMO summary - ${formatDue(today.toISOString().slice(0, 10))}`,
    `Active projects: ${projects.length}`,
    `Needs escalation: ${projects.filter((project) => ["blocked", "at-risk"].includes(project.status)).length}`,
    `Overdue actions: ${overdue.length || "None"}`,
    `Blocked projects: ${blockedProjects.map((project) => project.name).join(", ") || "None"}`,
    `Heavy owner load: ${heavyOwners.join(", ") || "Balanced"}`,
    "",
    "Top attention items:",
    ...getAttentionItems().map((action) => `- ${action.project}: ${action.text} (${action.owners.join(", ")})`),
  ].join("\n");
};

const getSlackMessage = () => {
  const sections = [
    "*Ongoing Projects:*",
    ...projects
      .filter((project) => project.category === "Ongoing")
      .map((project, index) => {
        const actions = project.actions
          .map((action, actionIndex) => {
            const ownerText = action.owners.map(formatSlackOwner).join(" ");
            const dueText = action.due ? ` ETA ${formatDue(action.due)}` : "";
            const progressText = action.progress ? ` (${action.progress} complete)` : "";
            return `    ${String.fromCharCode(97 + actionIndex)}. ${action.text}${progressText}${dueText} ${ownerText}`.trimEnd();
          })
          .join("\n");

        return `${index + 1}. ${project.name}:\n${actions}`;
      }),
    "",
    "*Presales:*",
    ...projects
      .filter((project) => project.category === "Presales")
      .map((project) => {
        const actions = project.actions
          .map((action) => {
            const ownerText = action.owners.map(formatSlackOwner).join(" ");
            return `${project.name} - ${action.text} ${ownerText}`.trimEnd();
          })
          .join("\n");

        return actions;
      }),
  ];

  return sections.join("\n");
};

const render = () => {
  renderMetrics();
  renderProjects();
  renderBandwidth();
  renderStatusMix();
  renderEtaRadar();
  renderOwnerHeatmap();
  renderAttentionQueue();
  renderDailySummary();
};

searchInput.addEventListener("input", renderProjects);
statusFilter.addEventListener("change", renderProjects);
resetFilters.addEventListener("click", () => {
  searchInput.value = "";
  statusFilter.value = "all";
  renderProjects();
});
copySummary.addEventListener("click", async () => {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(summaryText.value);
  } else {
    summaryText.select();
    document.execCommand("copy");
  }
  copySummary.textContent = "Copied";
  setTimeout(() => {
    copySummary.textContent = "Copy";
  }, 1400);
});
sendSlack.addEventListener("click", async () => {
  sendSlack.disabled = true;
  sendSlack.textContent = "Sending...";
  slackStatus.textContent = "";

  try {
    const response = await fetch("/api/slack", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: getSlackMessage(),
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Slack send failed");
    }

    slackStatus.textContent = "Sent to Slack channel.";
    sendSlack.textContent = "Sent";
  } catch (error) {
    slackStatus.textContent = error.message;
    sendSlack.textContent = "Send Slack";
  } finally {
    sendSlack.disabled = false;
    setTimeout(() => {
      sendSlack.textContent = "Send Slack";
    }, 1600);
  }
});

render();
