// ============================================================
// HACKATHON CONTROLLER
// Handles: paginated search, details, create, update, delete,
//          toggle interest, my submissions
// ============================================================
const Hackathon    = require('../models/Hackathon');
const User         = require('../models/User');
const Notification = require('../models/Notification');
const AppError     = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { streamUploadToCloudinary } = require('../middleware/uploadMiddleware');

// ── GET /api/hackathons ───────────────────────────────────────
// Public endpoint: returns approved hackathons with search + pagination
const getHackathons = asyncHandler(async (req, res) => {
  const {
    q,           // Full-text search
    mode,        // Online | Offline | Hybrid
    city, state,
    eventStatus, // Upcoming | Ongoing | Completed
    page  = 1,
    limit = 9,
  } = req.query;

  // Always filter to approved hackathons for public view
  const query = { approvalStatus: 'Approved' };

  // Full-text search using MongoDB text index
  if (q) query['$text'] = { $search: q };
  if (mode)        query['mode']              = mode;
  if (city)        query['location.city']     = { $regex: city,  $options: 'i' };
  if (state)       query['location.state']    = { $regex: state, $options: 'i' };
  if (eventStatus) query['eventStatus']       = eventStatus;

  const pageNum  = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip     = (pageNum - 1) * limitNum;

  const sortOption = q
    ? { score: { $meta: 'textScore' }, registrationDeadline: 1 } // Relevance sort for search
    : { registrationDeadline: 1 };                               // Deadline sort by default

  const [hackathons, total] = await Promise.all([
    Hackathon.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .populate('submittedBy', 'name college'),
    Hackathon.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      hackathons,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    },
  });
});

// ── GET /api/hackathons/my-submissions ────────────────────────
// Shows the logged-in user's submitted hackathons + their approval status
const getMySubmissions = asyncHandler(async (req, res) => {
  const hackathons = await Hackathon.find({ submittedBy: req.user.id })
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, data: { hackathons } });
});

// ── GET /api/hackathons/:id ───────────────────────────────────
// Full event details page data
const getHackathonById = asyncHandler(async (req, res, next) => {
  const hackathon = await Hackathon.findById(req.params.id)
    .populate('submittedBy', 'name avatarUrl college');

  if (!hackathon) return next(new AppError('Hackathon not found.', 404));

  // Count interested participants
  const interestedCount = await User.countDocuments({
    interestedHackathons: hackathon._id,
  });

  res.status(200).json({
    success: true,
    data:    { hackathon, interestedCount },
  });
});

// ── POST /api/hackathons ──────────────────────────────────────
// Submit a new hackathon; auto-approved for admins
const createHackathon = asyncHandler(async (req, res, next) => {
  const data = { ...req.body, submittedBy: req.user.id };

  // Parse JSON fields sent as form-data strings
  if (typeof data.teamSize === 'string')   data.teamSize   = JSON.parse(data.teamSize);
  if (typeof data.location === 'string')   data.location   = JSON.parse(data.location);
  if (typeof data.tags === 'string')       data.tags       = JSON.parse(data.tags);

  // Admins bypass the approval queue
  if (req.user.role === 'admin') data.approvalStatus = 'Approved';

  // Handle banner upload if provided
  if (req.file) {
    const result    = await streamUploadToCloudinary(req.file.buffer, 'hackmate/banners');
    data.bannerUrl  = result.secure_url;
  }

  const hackathon = await Hackathon.create(data);

  res.status(201).json({
    success: true,
    message: req.user.role === 'admin'
      ? 'Hackathon published successfully!'
      : 'Hackathon submitted for review. You will be notified once approved.',
    data: { hackathon },
  });
});

// ── PUT /api/hackathons/:id ───────────────────────────────────
const updateHackathon = asyncHandler(async (req, res, next) => {
  const hackathon = await Hackathon.findById(req.params.id);
  if (!hackathon) return next(new AppError('Hackathon not found.', 404));

  // Only the submitter or an admin can update
  if (hackathon.submittedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Not authorized to update this hackathon.', 403));
  }

  const updateData = { ...req.body };
  if (req.file) {
    const result         = await streamUploadToCloudinary(req.file.buffer, 'hackmate/banners');
    updateData.bannerUrl = result.secure_url;
  }

  const updated = await Hackathon.findByIdAndUpdate(req.params.id, updateData, {
    new:            true,
    runValidators:  true,
  });

  res.status(200).json({ success: true, message: 'Hackathon updated.', data: { hackathon: updated } });
});

// ── DELETE /api/hackathons/:id ────────────────────────────────
const deleteHackathon = asyncHandler(async (req, res, next) => {
  const hackathon = await Hackathon.findByIdAndDelete(req.params.id);
  if (!hackathon) return next(new AppError('Hackathon not found.', 404));
  res.status(200).json({ success: true, message: 'Hackathon deleted.' });
});

// ── POST /api/hackathons/:id/interest ─────────────────────────
// Toggle the current user's interest in a hackathon
const toggleInterest = asyncHandler(async (req, res, next) => {
  const hackathon = await Hackathon.findById(req.params.id);
  if (!hackathon) return next(new AppError('Hackathon not found.', 404));

  const userId     = req.user.id;
  const user       = await User.findById(userId);
  const isInterested = user.interestedHackathons.some(
    (id) => id.toString() === req.params.id
  );

  if (isInterested) {
    // Remove interest
    await User.findByIdAndUpdate(userId, {
      $pull: { interestedHackathons: hackathon._id },
    });
    return res.status(200).json({ success: true, message: 'Interest removed.', data: { interested: false } });
  } else {
    // Add interest
    await User.findByIdAndUpdate(userId, {
      $addToSet: { interestedHackathons: hackathon._id },
    });
    return res.status(200).json({ success: true, message: 'Marked as interested!', data: { interested: true } });
  }
});

module.exports = { getHackathons, getMySubmissions, getHackathonById, createHackathon, updateHackathon, deleteHackathon, toggleInterest };
