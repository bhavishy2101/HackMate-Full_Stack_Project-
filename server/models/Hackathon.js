// ============================================================
// HACKATHON MODEL
// Hackathons can be submitted by participants (pending approval)
// or created directly by admins (auto-approved).
// Text index enables full-text search across title/organizer/tags.
// ============================================================
const mongoose = require('mongoose');

const hackathonSchema = new mongoose.Schema(
  {
    // ── Core Info ─────────────────────────────────────────────
    title: {
      type:     String,
      required: [true, 'Hackathon title is required'],
      trim:     true,
    },
    organizer: {
      type:     String,
      required: [true, 'Organizer name is required'],
      trim:     true,
    },
    organizerEmail: {
      type:    String,
      trim:    true,
      default: '',
    },
    college:     { type: String, trim: true, default: '' },
    description: {
      type:     String,
      required: [true, 'Description is required'],
    },
    bannerUrl: { type: String, default: '' }, // Cloudinary URL

    // ── Location (relevant for Offline/Hybrid hackathons) ─────
    location: {
      city:  { type: String, default: '' },
      state: { type: String, default: '' },
      venue: { type: String, default: '' },
    },

    // ── Mode & Dates ──────────────────────────────────────────
    mode: {
      type:     String,
      enum:     ['Online', 'Offline', 'Hybrid'],
      required: [true, 'Hackathon mode is required'],
    },
    startDate:            { type: Date, required: [true, 'Start date is required'] },
    endDate:              { type: Date, required: [true, 'End date is required'] },
    registrationDeadline: { type: Date, required: [true, 'Registration deadline is required'] },
    eventStatus: {
      type:    String,
      enum:    ['Upcoming', 'Ongoing', 'Completed'],
      default: 'Upcoming',
    },

    // ── Rules ─────────────────────────────────────────────────
    teamSize: {
      min: { type: Number, default: 1, min: 1 },
      max: { type: Number, required: true, max: 10 },
    },
    tags:        [String], // e.g. ['AI/ML', 'Web3', 'FinTech']
    prizePool:   { type: String, default: 'TBA' },
    eligibility: {
      type:    String,
      default: 'Open to all university students',
    },
    officialUrl: {
      type:     String,
      required: [true, 'Official registration URL is required'],
    },

    // ── Moderation ────────────────────────────────────────────
    // Participant submissions start as 'Pending'; admin creates as 'Approved'
    approvalStatus: {
      type:    String,
      enum:    ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    rejectionReason: { type: String, default: '' },
    submittedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
  },
  { timestamps: true }
);

// ── Full-text search index ────────────────────────────────────
// Enables /api/hackathons?q=fintech to search across multiple fields
hackathonSchema.index(
  { title: 'text', organizer: 'text', college: 'text', tags: 'text' },
  { name: 'hackathon_text_index' }
);

// ── Compound index for filtered listing queries ───────────────
// Optimizes: GET /api/hackathons?approvalStatus=Approved&mode=Online
hackathonSchema.index({ approvalStatus: 1, mode: 1, registrationDeadline: 1 });

module.exports = mongoose.model('Hackathon', hackathonSchema);
