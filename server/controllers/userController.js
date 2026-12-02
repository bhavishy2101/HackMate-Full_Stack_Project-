// ============================================================
// USER CONTROLLER
// Handles: paginated teammate search, profile view, profile update,
//          avatar upload to Cloudinary, account deletion
// ============================================================
const User = require('../models/User');
const Team = require('../models/Team');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { streamUploadToCloudinary } = require('../middleware/uploadMiddleware');

// ── GET /api/users ─────────────────────────────────────────────
// Paginated search with optional filters for teammate discovery
const getUsers = asyncHandler(async (req, res) => {
  const {
    skill,        // Filter by skill name (partial match)
    role,         // Filter by preferred role
    city,         // Filter by city
    availability, // Filter by availability status
    experience,   // Filter by experience level
    hackathonId,  // Filter by interest in a specific hackathon
    q,            // General keyword search (name, college, bio)
    page  = 1,
    limit = 12,
  } = req.query;

  // Build query object dynamically
  const query = { role: 'participant' }; // Only show participants, not admins

  if (skill)        query['skills.name']     = { $regex: skill, $options: 'i' };
  if (role)         query['preferredRoles']  = { $in: [role] };
  if (city)         query['location.city']   = { $regex: city, $options: 'i' };
  if (availability) query['availability']    = availability;
  if (experience)   query['experienceLevel'] = experience;
  if (hackathonId)  query['interestedHackathons'] = hackathonId;

  if (q) {
    query['$or'] = [
      { name:    { $regex: q, $options: 'i' } },
      { college: { $regex: q, $options: 'i' } },
      { bio:     { $regex: q, $options: 'i' } },
    ];
  }

  const pageNum  = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip     = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-passwordHash')
      .sort({ lookingForTeam: -1, updatedAt: -1 }) // Prioritize available users
      .skip(skip)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      pagination: {
        page:       pageNum,
        limit:      limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    },
  });
});

// ── GET /api/users/:id ────────────────────────────────────────
// Public profile view - email hidden unless connected/teammates
const getUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id)
    .select('-passwordHash')
    .populate('interestedHackathons', 'title startDate mode');

  if (!user) return next(new AppError('User not found.', 404));

  if (user.role === 'admin' && req.user.role !== 'admin' && user._id.toString() !== req.user.id) {
    return next(new AppError('Admin profile details are private.', 403));
  }

  res.status(200).json({ success: true, data: { user } });
});

// ── PUT /api/users/profile ────────────────────────────────────
// Update logged-in user's profile (with optional avatar upload)
const updateProfile = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;

  // Destructure allowed fields (never allow role, passwordHash to be updated here)
  const {
    name, college, courseOrRole, bio,
    skills, preferredRoles, experienceLevel,
    availability, lookingForTeam,
    links, location,
  } = req.body;

  // Parse JSON strings if sent as form data (multipart)
  const parsedSkills        = typeof skills === 'string'        ? JSON.parse(skills) : skills;
  const parsedPreferredRoles = typeof preferredRoles === 'string' ? JSON.parse(preferredRoles) : preferredRoles;
  const parsedLinks         = typeof links === 'string'         ? JSON.parse(links) : links;
  const parsedLocation      = typeof location === 'string'      ? JSON.parse(location) : location;

  const updateData = {};
  if (name !== undefined)            updateData.name            = name;
  if (college !== undefined)         updateData.college         = college;
  if (courseOrRole !== undefined)    updateData.courseOrRole    = courseOrRole;
  if (bio !== undefined)             updateData.bio             = bio;
  if (parsedSkills !== undefined)    updateData.skills          = parsedSkills;
  if (parsedPreferredRoles !== undefined) updateData.preferredRoles = parsedPreferredRoles;
  if (experienceLevel !== undefined) updateData.experienceLevel = experienceLevel;
  if (availability !== undefined)    updateData.availability    = availability;
  if (lookingForTeam !== undefined)  updateData.lookingForTeam  = lookingForTeam;
  if (parsedLinks !== undefined)     updateData.links           = parsedLinks;
  if (parsedLocation !== undefined)  updateData.location        = parsedLocation;

  // Handle avatar upload if a file was provided
  if (req.file) {
    const result    = await streamUploadToCloudinary(req.file.buffer, 'hackmate/avatars');
    updateData.avatarUrl = result.secure_url;
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $set: updateData },
    { new: true, runValidators: true } // Return updated doc and run schema validators
  ).select('-passwordHash');

  if (!updatedUser) return next(new AppError('User not found.', 404));

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully!',
    data:    { user: updatedUser },
  });
});

// ── DELETE /api/users/profile ─────────────────────────────────
// Delete account (owner or admin only)
const deleteUser = asyncHandler(async (req, res, next) => {
  const userId = req.user.id;
  const user   = await User.findByIdAndDelete(userId);
  if (!user) return next(new AppError('User not found.', 404));

  // Clear auth cookie on account deletion
  res.cookie('token', '', { httpOnly: true, expires: new Date(0) });

  res.status(200).json({ success: true, message: 'Account deleted successfully.' });
});

module.exports = { getUsers, getUserById, updateProfile, deleteUser };
