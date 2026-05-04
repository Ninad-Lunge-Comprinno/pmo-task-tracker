export const getOwnerLoad = (projects, teamMembers) => {
  const counts = new Map(teamMembers.map((member) => [member._id, { member, count: 0 }]));

  projects.forEach((project) => {
    project.actions.forEach((action) => {
      action.owners.forEach((owner) => {
        const id = owner._id || owner;
        const entry = counts.get(id);
        if (entry) entry.count += 1;
      });
    });
  });

  return [...counts.values()].sort((a, b) => b.count - a.count);
};

export const getLoadPercent = (count, capacity) => Math.min(Math.round((count / Math.max(capacity, 1)) * 100), 100);

export const getLoadTone = (count, capacity) => {
  const ratio = count / Math.max(capacity, 1);

  if (ratio >= 1) return "hot";
  if (ratio >= 0.7) return "warm";
  return "calm";
};
