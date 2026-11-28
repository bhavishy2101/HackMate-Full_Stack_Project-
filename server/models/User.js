// ============================================================
// USER MODEL
// Central model - almost every other model references User.
// passwordHash is excluded from queries by default (select:false).
// Skills are embedded sub-documents (not referenced) for fast matching.
// ============================================================
const mongoose = require('mongoose');

// ── Sub-schema: Individual skill with proficiency level ───────
const skillSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  level: {
    type:    String,
    enum:    ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Intermediate',
  },
}, { _id: false }); // No separate _id needed for embedded skills

const userSchema = new mongoose.Schema(
  {
    // ── Identity ─────────────────────────────────────────────
    name: {
      type:     String,
      required: [true, 'Name is required'],
      trim:     true,
    },
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,          // Enforced at DB level (creates index)
      lowercase: true,
      trim:      true,
    },
    // NEVER returned in API responses - select:false hides it from queries
    passwordHash: {
      type:     String,
      required: function () { return this.authProvider !== 'google'; },
      select:   false,          // Hidden unless explicitly selected with '+passwordHash'
    },
    authProvider: {
      type:    String,
      enum:    ['local', 'google'],
      default: 'local',
    },
    googleId: {
      type:   String,
      sparse: true,
      index:  true,
    },
    role: {
      type:    String,
      enum:    ['participant', 'admin'],
      default: 'participant',
    },

    // ── Profile ───────────────────────────────────────────────
    avatarUrl: {
      type:    String,
      default: '', // Empty string = use initials badge fallback in UI
    },
    college:    { type: String, trim: true, default: '' },
    courseOrRole: { type: String, trim: true, default: '' }, // e.g. "B.Tech CSE, 3rd Year"
    location: {
      city:  { type: String, default: '' },
      state: { type: String, default: '' },
    },
    bio: {
      type:      String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      default:   '',
    },

    // ── Skills & Roles (used by Smart Matching Engine) ────────
    skills: [skillSchema], // Embedded array of { name, level }
    preferredRoles: [{
      type: String,
      enum: [
        'Frontend', 'Backend', 'Full Stack', 'UI/UX Designer',
        'AI/ML Engineer', 'Mobile Dev', 'DevOps', 'Product/Pitch',
      ],
    }],
    experienceLevel: {
      type:    String,
      enum:    ['Beginner', '1-2 Hackathons', '3-5 Hackathons', '5+ Hackathons / Winner'],
      default: 'Beginner',
    },

    // ── Availability (used by Smart Matching Engine) ──────────
    availability: {
      type:    String,
      enum:    ['Available', 'Busy', 'In a Team'],
      default: 'Available',
    },
    lookingForTeam: { type: Boolean, default: true },

    // ── Hackathon Interests (references) ─────────────────────
    interestedHackathons: [{
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Hackathon',
    }],

    // ── Social Links ──────────────────────────────────────────
    links: {
      github:    { type: String, default: '' },
      linkedin:  { type: String, default: '' },
      portfolio: { type: String, default: '' },
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

// ── Indexes for fast teammate searching ───────────────────────
// Used by /api/users?skill=React&availability=Available&city=Mumbai
userSchema.index({ 'skills.name': 1 });
userSchema.index({ availability: 1 });
userSchema.index({ 'location.city': 1 });
userSchema.index({ lookingForTeam: 1 });

module.exports = mongoose.model('User', userSchema);
