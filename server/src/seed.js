import mongoose from "mongoose";
import { connectDatabase } from "./config/db.js";
import { env, validateEnv } from "./config/env.js";
import { Project } from "./models/Project.js";
import { TeamMember } from "./models/TeamMember.js";
import { User } from "./models/User.js";

const memberNames = [
  "Suraj Lokre",
  "Saqib",
  "Pratibha",
  "Seema Sharma",
  "Sparsh",
  "Sandeep Santhosh",
  "Khushi Kalantri",
  "Akanksha Shendkar",
  "Harshal Choudhary",
  "Zuhair Wani",
];

const projectSeed = [
  {
    name: "Bobble",
    category: "ongoing",
    status: "at-risk",
    actions: [{ text: "Check with Rahul and close the pending dependency.", owners: ["Suraj Lokre"] }],
  },
  {
    name: "Loyalty Rewards",
    category: "ongoing",
    status: "at-risk",
    actions: [
      {
        text: "Migrate UAT services. Current progress: 12 of 34 completed.",
        externalOwners: ["Delivery team"],
        progress: 35,
      },
      { text: "Complete AD integration with the LR team.", owners: ["Saqib"] },
      { text: "Check Tevico pricing with Suraj.", owners: ["Pratibha", "Suraj Lokre"] },
    ],
  },
  {
    name: "Cash Invoice",
    category: "ongoing",
    status: "at-risk",
    actions: [
      { text: "Crowdstrike is in process with the team.", externalOwners: ["Security team"], dueDate: "2026-04-29" },
      { text: "Check Datadog license availability.", owners: ["Suraj Lokre"] },
    ],
  },
  {
    name: "Patseer",
    category: "ongoing",
    status: "waiting",
    actions: [
      { text: "Customer to add more services. Current progress: 23 completed.", externalOwners: ["Customer"] },
      { text: "Follow up for awaited server list.", owners: ["Pratibha"] },
    ],
  },
  {
    name: "miniOrange",
    category: "ongoing",
    status: "waiting",
    actions: [
      { text: "Next set of instances to be migrated.", externalOwners: ["Customer"] },
      { text: "Testing validation from client team.", externalOwners: ["Client team"], dueDate: "2026-04-24" },
    ],
  },
  {
    name: "Docustack",
    category: "ongoing",
    status: "blocked",
    actions: [{ text: "Customer is awaiting credit resolution before moving ahead.", owners: ["Seema Sharma"] }],
  },
  {
    name: "Vaani Research",
    category: "ongoing",
    status: "at-risk",
    actions: [
      { text: "Customer to validate the setup and revert.", externalOwners: ["Customer"], dueDate: "2026-04-27" },
      { text: "Create KT document.", owners: ["Sparsh"] },
    ],
  },
  {
    name: "Motadata",
    category: "ongoing",
    status: "at-risk",
    actions: [{ text: "Check bill waiver with Suraj.", owners: ["Saqib", "Sandeep Santhosh"] }],
  },
  {
    name: "Portkey",
    category: "ongoing",
    status: "on-track",
    actions: [{ text: "Complete report and share WAFR.", owners: ["Saqib"], dueDate: "2026-04-30" }],
  },
  {
    name: "IoT Core",
    category: "ongoing",
    status: "on-track",
    actions: [{ text: "Complete SDP next action.", owners: ["Saqib"] }],
  },
  {
    name: "Network Template",
    category: "ongoing",
    status: "on-track",
    actions: [
      {
        text: "Drive template completion with assigned owners.",
        owners: ["Saqib", "Khushi Kalantri", "Akanksha Shendkar"],
        dueDate: "2026-04-30",
      },
    ],
  },
  {
    name: "Elision Tech TCO",
    category: "presales",
    status: "at-risk",
    actions: [{ text: "Follow up with Suraj on next actions.", owners: ["Harshal Choudhary", "Suraj Lokre"] }],
  },
  {
    name: "DigyTech",
    category: "presales",
    status: "on-track",
    actions: [{ text: "Review cost estimate.", owners: ["Zuhair Wani"] }],
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableMongoError = (error) => {
  const message = error?.message || "";
  return (
    error?.errorLabelSet?.has?.("ResetPool") ||
    error?.hasErrorLabel?.("RetryableWriteError") ||
    message.includes("tlsv1 alert internal error") ||
    message.includes("ECONNRESET") ||
    message.includes("connection") ||
    message.includes("network")
  );
};

const withRetry = async (operationName, operation, attempts = 3) => {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      if (!isRetryableMongoError(error) || attempt === attempts) {
        break;
      }

      const delay = attempt * 1000;
      console.warn(`${operationName} failed on attempt ${attempt}. Retrying in ${delay}ms...`);
      await wait(delay);
    }
  }

  throw lastError;
};

validateEnv();
await connectDatabase();

const members = [];

for (const name of memberNames) {
  const member = await withRetry(`Seed team member ${name}`, () =>
    TeamMember.findOneAndUpdate(
      { name },
      {
        $setOnInsert: {
          name,
          role: "Contributor",
          capacity: 5,
          slackId: "",
          active: true,
        },
      },
      {
        new: true,
        setDefaultsOnInsert: true,
        upsert: true,
      },
    ),
  );

  members.push(member);
}

const memberByName = new Map(members.map((member) => [member.name, member._id]));

for (const project of projectSeed) {
  const projectDocument = {
    ...project,
    actions: project.actions.map((action) => ({
      text: action.text,
      dueDate: action.dueDate ? new Date(`${action.dueDate}T00:00:00Z`) : undefined,
      progress: action.progress,
      owners: (action.owners || []).map((owner) => memberByName.get(owner)).filter(Boolean),
      externalOwners: action.externalOwners || [],
    })),
  };

  await withRetry(`Seed project ${project.name}`, () =>
    Project.findOneAndUpdate(
      { name: project.name },
      { $set: projectDocument },
      {
        new: true,
        setDefaultsOnInsert: true,
        upsert: true,
        runValidators: true,
      },
    ),
  );
}

const admin = await withRetry(`Find admin ${env.seedAdminEmail}`, () => User.findOne({ email: env.seedAdminEmail }));

if (!admin) {
  await withRetry(`Create admin ${env.seedAdminEmail}`, async () =>
    User.create({
      name: env.seedAdminName,
      email: env.seedAdminEmail,
      passwordHash: await User.hashPassword(env.seedAdminPassword),
    }),
  );
}

console.log("Seed complete");
console.log(`Admin login email: ${env.seedAdminEmail}`);

await mongoose.disconnect();
