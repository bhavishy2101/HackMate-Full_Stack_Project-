// ============================================================
// TEAM MODEL
// A team is always linked to exactly one Hackathon.
// openPositions tracks unfilled roles that applicants can apply for.
// Auto-creates a team Conversation room when created (see teamController).
// ============================================================
const mongoose = require('mongoose');

// ── Sub-schema: Open position in the team ─────────────────────
const openPositionSchema = new mongoose.Schema({
  role:          { type: String, required: true }, // e.g. 'Frontend Developer'
  skillRequired: { type: String, default: '' },    // e.g. 'React, TypeScript'
  isFilled:      { type: Boolean, default: false },
}, { _id: true }); // Keep _id so we can reference position when accepting applications

const teamSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Team name is required'],
      trim:     true,
    },
    description: {
      type:     String,
      required: [true, 'Team description is required'],
    },
    // Team leader has full control: edit, invite, accept/reject applications
    leaderId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    // Which hackathon this team is competing in
    hackathonId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Hackathon',
      required: true,
    },
    // All confirmed team members (includes leader)
    memberIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref:  'User',
    }],
    // Skills the team needs (used by Smart Matching Engine to find candidates)
    requiredSkills: [String], // e.g. ['React', 'Node.js', 'Python']
    // Specific roles the team is looking to fill
    openPositions: [openPositionSchema],
    minSize: { type: Number, default: 2 },
    maxSize: { type: Number, required: true },
    status: {
      type:    String,
      enum:    ['Recruiting', 'Full', 'Closed'],
      default: 'Recruiting',
    },
  },
  { timestamps: true }
);

// ── Indexes for Recruitment Board search ──────────────────────
teamSchema.index({ hackathonId: 1, status: 1 });
teamSchema.index({ requiredSkills: 1 });

module.exports = mongoose.model('Team', teamSchema);
