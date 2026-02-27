const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codefolio';

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB, seeding demo users…');

  const usernames = ['demo1', 'demo2'];
  await User.deleteMany({ username: { $in: usernames } });

  const passwordHash = await bcrypt.hash('demo1234', 10);

  const users = await User.insertMany([
    {
      username: 'demo1',
      email: 'demo1@example.com',
      passwordHash,
      name: 'Demo Minimal',
      bio: 'Full Stack Developer focusing on clean, minimal UX and robust APIs.',
      socialLinks: {
        github: 'https://github.com/demo1',
        linkedin: 'https://www.linkedin.com/in/demo1',
      },
      resumeUrl: 'https://example.com/demo1-resume.pdf',
      projects: [
        {
          title: 'Issue Tracker',
          description: 'Lightweight issue tracker built with MERN stack.',
          techStack: ['React', 'Node', 'MongoDB'],
          repoLink: 'https://github.com/demo1/issue-tracker',
          liveLink: 'https://issue-demo1.app',
        },
        {
          title: 'Dev Blog',
          description: 'Markdown-based developer blog with static generation.',
          techStack: ['Next.js', 'TypeScript'],
          repoLink: 'https://github.com/demo1/dev-blog',
        },
      ],
      skills: [
        { category: 'Frontend', skills: ['React', 'TypeScript', 'Tailwind CSS'] },
        { category: 'Backend', skills: ['Node.js', 'Express', 'PostgreSQL'] },
        { category: 'DevOps', skills: ['Docker', 'GitHub Actions'] },
      ],
      templateId: 'minimal',
      isPro: false,
    },
    {
      username: 'demo2',
      email: 'demo2@example.com',
      passwordHash,
      name: 'Demo Cyberpunk',
      bio: 'Building neon‑lit web experiences and high‑performance APIs.',
      socialLinks: {
        github: 'https://github.com/demo2',
        twitter: 'https://twitter.com/demo2',
      },
      resumeUrl: 'https://example.com/demo2-resume.pdf',
      projects: [
        {
          title: 'Realtime Dashboard',
          description: 'Websocket‑powered dashboard for monitoring deployments.',
          techStack: ['React', 'Node', 'Socket.IO'],
          repoLink: 'https://github.com/demo2/realtime-dashboard',
        },
        {
          title: 'Neon Portfolio',
          description: 'Experimental portfolio with cyberpunk aesthetic.',
          techStack: ['React', 'Framer Motion'],
        },
      ],
      skills: [
        { category: 'Frontend', skills: ['React', 'Framer Motion', 'Vite'] },
        { category: 'Backend', skills: ['Node.js', 'GraphQL'] },
        { category: 'DevOps', skills: ['Kubernetes', 'Prometheus'] },
      ],
      templateId: 'cyberpunk',
      isPro: true,
      customDomain: 'demo2.dev',
    },
  ]);

  console.log('Seeded users:', users.map((u) => u.username));
  await mongoose.disconnect();
  console.log('Done.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

