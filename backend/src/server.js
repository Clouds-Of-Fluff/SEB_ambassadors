const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const dataDir = path.join(__dirname, "..", "data");
const dataFile = path.join(dataDir, "db.json");

const allowedOrigins = [FRONTEND_ORIGIN, "http://localhost:5173", "http://localhost:5174"];
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      const isAllowed =
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin);
      if (isAllowed) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);
app.use(express.json());
app.use(cookieParser());

const baseTeams = ["Team Green", "Team Forest", "Team Future", "Team Impact"];

function createDefaultDb() {
  return {
    ambassadors: [],
    teams: [...baseTeams],
    lessons: [],
    announcements: [],
    feedbacks: [],
    moderators: []
  };
}

function generateId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

function seedBotAmbassadors(db) {
  if (db.ambassadors.length > 0) {
    return db;
  }

  const bots = [
    {
      id: generateId("amb"),
      fullName: "Austeja V.",
      email: "bot.austeja@seb.local",
      team: "Team Green",
      bio: "Financial literacy workshop ambassador.",
      school: "Vilnius Lyceum",
      city: "Vilnius",
      customPoints: 0,
      isBot: true,
      createdAt: new Date().toISOString()
    },
    {
      id: generateId("amb"),
      fullName: "Mantas K.",
      email: "bot.mantas@seb.local",
      team: "Team Forest",
      bio: "Career and entrepreneurship lessons.",
      school: "Kaunas Gymnasium",
      city: "Kaunas",
      customPoints: 0,
      isBot: true,
      createdAt: new Date().toISOString()
    },
    {
      id: generateId("amb"),
      fullName: "Egle P.",
      email: "bot.egle@seb.local",
      team: "Team Future",
      bio: "Practical budgeting and savings mentor.",
      school: "Klaipeda School",
      city: "Klaipeda",
      customPoints: 0,
      isBot: true,
      createdAt: new Date().toISOString()
    },
    {
      id: generateId("amb"),
      fullName: "Dominykas R.",
      email: "bot.dominykas@seb.local",
      team: "Team Impact",
      bio: "Youth banking awareness advocate.",
      school: "Panevezys School",
      city: "Panevezys",
      customPoints: 0,
      isBot: true,
      createdAt: new Date().toISOString()
    }
  ];

  db.ambassadors = bots;

  db.lessons = [
    {
      id: generateId("lesson"),
      ambassadorId: bots[0].id,
      date: "2026-03-20",
      studentCount: 27,
      theme: "Financial literacy basics",
      photo: "demo-photo.jpg",
      socialLink: "https://instagram.com/example",
      facebookLink: "https://facebook.com/groups/example",
      reflection: "Great engagement from students.",
      status: "approved",
      createdAt: new Date().toISOString()
    },
    {
      id: generateId("lesson"),
      ambassadorId: bots[1].id,
      date: "2026-03-24",
      studentCount: 21,
      theme: "Career planning",
      photo: "",
      socialLink: "https://linkedin.com/posts/example",
      facebookLink: "",
      reflection: "Good Q&A participation.",
      status: "approved",
      createdAt: new Date().toISOString()
    },
    {
      id: generateId("lesson"),
      ambassadorId: bots[1].id,
      date: "2026-03-28",
      studentCount: 24,
      theme: "Interview skills",
      photo: "interview-photo.jpg",
      socialLink: "",
      facebookLink: "",
      reflection: "Roleplay format worked well.",
      status: "pending",
      createdAt: new Date().toISOString()
    },
    {
      id: generateId("lesson"),
      ambassadorId: bots[2].id,
      date: "2026-03-27",
      studentCount: 22,
      theme: "Saving habits",
      photo: "",
      socialLink: "",
      facebookLink: "",
      reflection: "Needs clearer structure next time.",
      status: "rejected",
      createdAt: new Date().toISOString()
    }
  ];

  db.announcements = [
    {
      id: generateId("ann"),
      title: "Welcome to Spring Programme",
      content: "Please keep posting lessons weekly and share social links where possible.",
      createdAt: new Date().toISOString(),
      createdBy: "moderator@seb.local"
    }
  ];

  db.feedbacks = [
    {
      id: generateId("fb"),
      ambassadorId: bots[0].id,
      rating: 5,
      comment: "Very engaging and practical lesson.",
      createdAt: new Date().toISOString()
    },
    {
      id: generateId("fb"),
      ambassadorId: bots[1].id,
      rating: 4,
      comment: "Clear examples, students asked good questions.",
      createdAt: new Date().toISOString()
    }
  ];

  return db;
}

function ensureDataStore() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    const seeded = seedBotAmbassadors(createDefaultDb());
    fs.writeFileSync(dataFile, JSON.stringify(seeded, null, 2), "utf-8");
    return seeded;
  }

  try {
    const raw = fs.readFileSync(dataFile, "utf-8");
    const parsed = raw ? JSON.parse(raw) : createDefaultDb();
    const merged = {
      ...createDefaultDb(),
      ...parsed
    };
    const hadAmbassadors = Array.isArray(merged.ambassadors) && merged.ambassadors.length > 0;
    const seeded = seedBotAmbassadors(merged);
    if (!hadAmbassadors) {
      fs.writeFileSync(dataFile, JSON.stringify(seeded, null, 2), "utf-8");
    }
    return seeded;
  } catch (error) {
    const seeded = seedBotAmbassadors(createDefaultDb());
    fs.writeFileSync(dataFile, JSON.stringify(seeded, null, 2), "utf-8");
    return seeded;
  }
}

let db = ensureDataStore();

function saveDb() {
  fs.writeFileSync(dataFile, JSON.stringify(db, null, 2), "utf-8");
}

function computeLeaderboard() {
  const approvedLessons = db.lessons.filter((lesson) => lesson.status === "approved");
  const rows = db.ambassadors.map((ambassador) => {
    const lessons = approvedLessons
      .filter((lesson) => lesson.ambassadorId === ambassador.id)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let meters = 0;
    let photoBonus = 0;
    let socialBonus = 0;
    let facebookBonus = 0;
    let lessonBaseMeters = 0;
    const customPoints = Number(ambassador.customPoints || 0);

    lessons.forEach((lesson, index) => {
      const lessonMeters = index === 0 ? 1000 : 500;
      lessonBaseMeters += lessonMeters;
      meters += lessonMeters;

      if (lesson.photo) {
        meters += 500;
        photoBonus += 500;
      }
      if (lesson.socialLink) {
        meters += 100;
        socialBonus += 100;
      }
      if (lesson.facebookLink) {
        meters += 50;
        facebookBonus += 50;
      }
    });

    meters += customPoints;

    return {
      ...ambassador,
      meters,
      lessonCount: lessons.length,
      breakdown: {
        lessonBaseMeters,
        photoBonus,
        socialBonus,
        facebookBonus,
        customPoints
      }
    };
  });

  const ranked = rows
    .sort((a, b) => {
      if (b.meters !== a.meters) {
        return b.meters - a.meters;
      }
      return b.lessonCount - a.lessonCount;
    })
    .map((row, index) => ({ ...row, rank: index + 1 }));

  const teamRows = db.teams
    .map((teamName) => {
      const members = ranked.filter((ambassador) => ambassador.team === teamName);
      const meters = members.reduce((sum, member) => sum + member.meters, 0);
      return {
        team: teamName,
        meters,
        ambassadorCount: members.length
      };
    })
    .sort((a, b) => b.meters - a.meters)
    .map((team, index) => ({ ...team, rank: index + 1 }));

  return { ambassadors: ranked, teams: teamRows };
}

app.post("/api/auth/login", (req, res) => {
  const { email, role } = req.body;
  if (!email || !role) {
    return res.status(400).json({ message: "Email and role are required" });
  }
  return res.json({ token: "demo-token", role, email });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/teams", (req, res) => {
  res.json({ teams: db.teams });
});

app.get("/api/ambassadors", (req, res) => {
  res.json({ ambassadors: db.ambassadors });
});

app.post("/api/ambassadors/ensure", (req, res) => {
  const { email, fullName } = req.body;
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  let ambassador = db.ambassadors.find((item) => item.email.toLowerCase() === String(email).toLowerCase());
  if (!ambassador) {
    ambassador = {
      id: generateId("amb"),
      fullName: fullName || email.split("@")[0],
      email,
      team: db.teams[0] || "Team Green",
      bio: "",
      school: "",
      city: "",
      customPoints: 0,
      isBot: false,
      createdAt: new Date().toISOString()
    };
    db.ambassadors.push(ambassador);
    saveDb();
  }

  return res.json({ ambassador });
});

app.post("/api/ambassadors", (req, res) => {
  const {
    fullName,
    email,
    team = db.teams[0] || "Team Green",
    bio = "",
    school = "",
    city = "",
    customPoints = 0,
    isBot = true
  } = req.body;

  if (!fullName || !email) {
    return res.status(400).json({ message: "fullName and email are required" });
  }

  const exists = db.ambassadors.some((item) => item.email.toLowerCase() === String(email).toLowerCase());
  if (exists) {
    return res.status(409).json({ message: "Ambassador with this email already exists" });
  }

  if (!db.teams.includes(team)) {
    db.teams.push(team);
  }

  const ambassador = {
    id: generateId("amb"),
    fullName,
    email,
    team,
    bio,
    school,
    city,
    customPoints: Number(customPoints) || 0,
    isBot: Boolean(isBot),
    createdAt: new Date().toISOString()
  };
  db.ambassadors.push(ambassador);
  saveDb();
  res.status(201).json({ ambassador });
});

app.patch("/api/ambassadors/:id", (req, res) => {
  const ambassador = db.ambassadors.find((item) => item.id === req.params.id);
  if (!ambassador) {
    return res.status(404).json({ message: "Ambassador not found" });
  }

  const allowed = ["fullName", "email", "team", "bio", "school", "city"];
  allowed.forEach((key) => {
    if (req.body[key] !== undefined) {
      ambassador[key] = req.body[key];
    }
  });

  if (ambassador.team && !db.teams.includes(ambassador.team)) {
    db.teams.push(ambassador.team);
  }

  saveDb();
  res.json({ ambassador });
});

app.delete("/api/ambassadors/:id", (req, res) => {
  const exists = db.ambassadors.some((item) => item.id === req.params.id);
  if (!exists) {
    return res.status(404).json({ message: "Ambassador not found" });
  }

  db.ambassadors = db.ambassadors.filter((item) => item.id !== req.params.id);
  db.lessons = db.lessons.filter((lesson) => lesson.ambassadorId !== req.params.id);
  saveDb();
  res.status(204).send();
});

app.post("/api/ambassadors/:id/custom-points", (req, res) => {
  const ambassador = db.ambassadors.find((item) => item.id === req.params.id);
  if (!ambassador) {
    return res.status(404).json({ message: "Ambassador not found" });
  }
  const points = Number(req.body.points);
  if (!Number.isFinite(points)) {
    return res.status(400).json({ message: "Valid points value is required" });
  }
  ambassador.customPoints = Number(ambassador.customPoints || 0) + points;
  saveDb();
  return res.json({ ambassador });
});

app.post("/api/lessons", (req, res) => {
  const {
    ambassadorId,
    date,
    studentCount,
    theme,
    photo = "",
    socialLink = "",
    facebookLink = "",
    reflection = ""
  } = req.body;

  if (!ambassadorId || !date || !studentCount || !theme) {
    return res.status(400).json({ message: "ambassadorId, date, studentCount and theme are required" });
  }

  const ambassadorExists = db.ambassadors.some((item) => item.id === ambassadorId);
  if (!ambassadorExists) {
    return res.status(404).json({ message: "Ambassador not found" });
  }

  const lesson = {
    id: generateId("lesson"),
    ambassadorId,
    date,
    studentCount: Number(studentCount),
    theme,
    photo,
    socialLink,
    facebookLink,
    reflection,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  db.lessons.push(lesson);
  saveDb();
  res.status(201).json({ lesson });
});

app.get("/api/lessons", (req, res) => {
  const { ambassadorId, status } = req.query;
  let lessons = [...db.lessons];
  if (ambassadorId) {
    lessons = lessons.filter((lesson) => lesson.ambassadorId === ambassadorId);
  }
  if (status) {
    lessons = lessons.filter((lesson) => lesson.status === status);
  }
  const byAmbassadorId = new Map(db.ambassadors.map((item) => [item.id, item]));
  const mapped = lessons
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((lesson) => ({
      ...lesson,
      ambassadorName: byAmbassadorId.get(lesson.ambassadorId)?.fullName || "Unknown"
    }));
  return res.json({ lessons: mapped });
});

app.patch("/api/lessons/:id/status", (req, res) => {
  const lesson = db.lessons.find((item) => item.id === req.params.id);
  if (!lesson) {
    return res.status(404).json({ message: "Lesson not found" });
  }
  const status = req.body.status;
  if (!["approved", "pending", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  lesson.status = status;
  saveDb();
  return res.json({ lesson });
});

app.get("/api/announcements", (req, res) => {
  const announcements = [...db.announcements].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.json({ announcements });
});

app.post("/api/announcements", (req, res) => {
  const { title, content, createdBy = "moderator" } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "title and content are required" });
  }
  const announcement = {
    id: generateId("ann"),
    title,
    content,
    createdBy,
    createdAt: new Date().toISOString()
  };
  db.announcements.push(announcement);
  saveDb();
  res.status(201).json({ announcement });
});

app.get("/api/feedbacks", (req, res) => {
  const byAmbassadorId = new Map(db.ambassadors.map((item) => [item.id, item]));
  const feedbacks = [...db.feedbacks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((feedback) => ({
      ...feedback,
      ambassadorName: byAmbassadorId.get(feedback.ambassadorId)?.fullName || "Unknown"
    }));
  res.json({ feedbacks });
});

app.get("/api/leaderboard", (req, res) => {
  res.json(computeLeaderboard());
});

app.get("/api/moderator/overview", (req, res) => {
  const pendingLessons = db.lessons.filter((lesson) => lesson.status === "pending").length;
  const allLessons = db.lessons.length;
  res.json({
    pendingLessons,
    allLessons
  });
});

app.listen(PORT, () => {
  console.log(`SEB Ambassadors backend running on http://localhost:${PORT}`);
});

