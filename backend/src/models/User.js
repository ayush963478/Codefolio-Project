const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    techStack: [{ type: String }],
    repoLink: { type: String },
    liveLink: { type: String },
    screenshotUrl: { type: String },
  },
  { _id: false }
);

const SkillCategorySchema = new mongoose.Schema(
  {
    category: { type: String, required: true }, // e.g. Frontend, Backend, DevOps
    skills: [{ type: String }],
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    bio: { type: String },
    avatarUrl: { type: String },
    socialLinks: {
      github: String,
      linkedin: String,
      twitter: String,
      website: String,
    },
    resumeUrl: { type: String },
    projects: [ProjectSchema],
    skills: [SkillCategorySchema],
    templateId: { type: String, default: 'minimal' },
    isPro: { type: Boolean, default: false },
    customDomain: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);

