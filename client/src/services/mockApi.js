// ============================================================
// MOCK API SERVICE - HackMate Demo Mode
// ============================================================
// This module re-implements every function from api.js but
// returns data from the in-memory mockData.js store instead
// of making real HTTP requests.
//
// Key design decisions:
//  1. All functions are async and add a small artificial
//     delay (200–400 ms) so the UI shows loading spinners
//     exactly as it would with a real backend.
//  2. Mutations (apply, accept, reject, etc.) update the
//     module-level mutable arrays so state persists across
//     the same browser session.
//  3. The "logged in" user is stored in localStorage under
//     the key 'hackmate_demo_user' as a JSON string.
//  4. Response shapes exactly match the real server so no
//     page component needs to change a single line.
// ============================================================

import {
  MOCK_USERS,
  MOCK_HACKATHONS,
  MOCK_TEAMS,
  MOCK_APPLICATIONS,
  MOCK_INVITATIONS,
  MOCK_NOTIFICATIONS,
  MOCK_CONVERSATIONS,
  MOCK_MESSAGES,
  MOCK_REPORTS,
  MOCK_ANALYTICS,
  checkPassword,
} from './mockData.js';

// ── LocalStorage helpers ──────────────────────────────────────
const LS_KEY = 'hackmate_demo_user';
const CUSTOM_USERS_KEY = 'hackmate_custom_users';

const getCustomUsers = () => {
  try {
    const raw = localStorage.getItem(CUSTOM_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveCustomUser = (user) => {
  try {
    const existing = getCustomUsers();
    const idx = existing.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (idx >= 0) {
      existing[idx] = user;
    } else {
      existing.push(user);
    }
    localStorage.setItem(CUSTOM_USERS_KEY, JSON.stringify(existing));
  } catch (e) {
    console.error('Failed to save custom user to localStorage', e);
  }
};

// ── Mutable in-memory state ──────────────────────────────────
// We copy seed arrays + any custom registered users from localStorage
let users         = [
  ...MOCK_USERS.map((u) => ({ ...u })),
  ...getCustomUsers(),
];
let hackathons    = MOCK_HACKATHONS.map((h) => ({ ...h }));
let teams         = MOCK_TEAMS.map((t) => ({ ...t }));
let applications  = MOCK_APPLICATIONS.map((a) => ({ ...a }));
let invitations   = MOCK_INVITATIONS.map((i) => ({ ...i }));
let notifications = MOCK_NOTIFICATIONS.map((n) => ({ ...n }));
let conversations = MOCK_CONVERSATIONS.map((c) => ({ ...c }));
let messages      = Object.fromEntries(
  Object.entries(MOCK_MESSAGES).map(([k, v]) => [k, v.map((m) => ({ ...m }))])
);
let reports       = MOCK_REPORTS.map((r) => ({ ...r }));

// ── ID generator ─────────────────────────────────────────────
let _counter = 1000;
const newId = (prefix = 'mock') => `${prefix}_${Date.now()}_${_counter++}`;

// ── Artificial delay ─────────────────────────────────────────
// Mimics real network latency so the UI renders loading states
const delay = (ms = 250) => new Promise((res) => setTimeout(res, ms));

export const getMockCurrentUser = () => {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setMockCurrentUser = (user) => {
  if (user) {
    // Strip password before saving
    const { password: _pw, ...safe } = user;
    localStorage.setItem(LS_KEY, JSON.stringify(safe));
    return safe;
  } else {
    localStorage.removeItem(LS_KEY);
    return null;
  }
};

// ── Standard response wrapper ─────────────────────────────────
// Real server always returns: { status: 'success', data: { ... } }
const ok = (data) => ({ data: { status: 'success', data } });

// ── Error helper ──────────────────────────────────────────────
// Throws an object that axios-shaped error handlers recognise
const mockError = (message, status = 400) => {
  const err = new Error(message);
  err.response = { status, data: { status: 'error', message } };
  throw err;
};

// ============================================================
// AUTH API
// ============================================================
export const authAPI = {
  // POST /auth/login - match email+password against MOCK_USERS and custom registered users
  login: async ({ email, password }) => {
    await delay(350);
    // Look up in all users (seed + custom registered)
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      mockError('Invalid email or password.', 401);
    }
    // Persist to localStorage so page refresh keeps the session
    const saved = setMockCurrentUser(user);
    return ok({ user: saved });
  },

  // POST /auth/register - create a new user and persist both to in-memory and localStorage
  register: async (data) => {
    await delay(350);
    // Validate uniqueness
    if (users.find((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      mockError('An account with this email already exists. Please sign in instead.', 409);
    }
    const newUser = {
      _id:          newId('user'),
      name:         data.name,
      email:        data.email,
      password:     data.password, // persisted in custom users storage so they can log in next time
      role:         'participant',
      avatar:       null,
      bio:          data.courseOrRole ? `${data.courseOrRole}${data.college ? ` at ${data.college}` : ''}` : 'Aspiring hackathon participant',
      skills:       ['React', 'Node.js', 'JavaScript'],
      experience:   'beginner',
      availability: 'weekends',
      location:     data.college || 'India',
      college:      data.college || '',
      courseOrRole: data.courseOrRole || '',
      links:        { github: '', linkedin: '', portfolio: '' },
      interestedHackathons: [],
      createdAt:    new Date().toISOString(),
    };
    users.push(newUser);
    saveCustomUser(newUser); // Save to persistent localStorage!
    const saved = setMockCurrentUser(newUser); // Auto-login immediately!
    return ok({ user: saved });
  },

  // POST /auth/google - sign in or auto-register via Google profile
  googleAuth: async ({ email, name, avatarUrl, googleId }) => {
    await delay(300);
    if (!email) {
      mockError('Google email is required.', 400);
    }
    const normalizedEmail = email.trim().toLowerCase();
    let user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      user = {
        _id:          newId('user'),
        name:         (name || normalizedEmail.split('@')[0]).trim(),
        email:        normalizedEmail,
        password:     null,
        authProvider: 'google',
        googleId:     googleId || `google_${Date.now()}`,
        role:         'participant',
        avatarUrl:    avatarUrl || '',
        bio:          'Signed in with Google',
        skills:       [{ name: 'React', level: 'Intermediate' }, { name: 'JavaScript', level: 'Intermediate' }],
        preferredRoles: ['Full Stack'],
        experienceLevel: 'Beginner',
        availability: 'Available',
        lookingForTeam: true,
        college:      '',
        courseOrRole: 'Hackathon Builder',
        links:        { github: '', linkedin: '', portfolio: '' },
        interestedHackathons: [],
        createdAt:    new Date().toISOString(),
      };
      users.push(user);
      saveCustomUser(user);
    }
    const saved = setMockCurrentUser(user);
    return ok({ user: saved });
  },

  // POST /auth/logout - clear localStorage session
  logout: async () => {
    await delay(100);
    setMockCurrentUser(null);
    return ok({});
  },

  // GET /auth/me - return current user from localStorage
  getMe: async () => {
    await delay(100);
    const user = getMockCurrentUser();
    if (!user) mockError('Not authenticated', 401);
    // Return freshest copy from in-memory users, or fallback to saved session
    const fresh = users.find((u) => u._id === user._id) || user;
    const { password: _pw, ...safe } = fresh;
    return ok({ user: safe });
  },
};

// ============================================================
// USERS API
// ============================================================
export const usersAPI = {
  // GET /users - return all participants (excludes admin)
  getAll: async (params = {}) => {
    await delay(300);
    const {
      search = '',
      q = '',
      skills = '',
      skill = '',
      role = '',
      city = '',
      experience = '',
      experienceLevel = '',
      availability = '',
    } = params;

    let result = users.filter((u) => u.role !== 'admin');

    // General search filter (q or search)
    const searchTerm = (q || search).trim().toLowerCase();
    if (searchTerm) {
      result = result.filter((u) => {
        const nameMatch = (u.name || '').toLowerCase().includes(searchTerm);
        const bioMatch = (u.bio || '').toLowerCase().includes(searchTerm);
        const collegeMatch = (u.college || '').toLowerCase().includes(searchTerm);
        const roleMatch = (u.courseOrRole || '').toLowerCase().includes(searchTerm);
        const skillMatch = (u.skills || []).some((s) => {
          const str = typeof s === 'string' ? s : (s?.name || '');
          return str.toLowerCase().includes(searchTerm);
        });
        return nameMatch || bioMatch || collegeMatch || roleMatch || skillMatch;
      });
    }

    // Skills filter (skill or skills query param, handles comma-separated lists)
    const skillTerm = (skill || skills).trim().toLowerCase();
    if (skillTerm) {
      const wantedSkills = skillTerm
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      result = result.filter((u) =>
        wantedSkills.some((ws) =>
          (u.skills || []).some((s) => {
            const str = typeof s === 'string' ? s : (s?.name || '');
            return str.toLowerCase().includes(ws);
          })
        )
      );
    }

    // Role filter
    if (role && role !== 'All Preferred Roles') {
      const roleLower = role.toLowerCase();
      result = result.filter((u) => {
        const inPreferred = (u.preferredRoles || []).some((r) => r.toLowerCase().includes(roleLower));
        const inCourseRole = (u.courseOrRole || '').toLowerCase().includes(roleLower);
        const inBio = (u.bio || '').toLowerCase().includes(roleLower);
        return inPreferred || inCourseRole || inBio;
      });
    }

    // City / location filter
    if (city) {
      const cityLower = city.trim().toLowerCase();
      result = result.filter((u) => {
        const locStr = u.location && typeof u.location === 'object'
          ? `${u.location.city || ''} ${u.location.state || ''}`
          : (typeof u.location === 'string' ? u.location : '');
        return locStr.toLowerCase().includes(cityLower);
      });
    }

    // Experience filter
    const expTerm = (experience || experienceLevel).toLowerCase();
    if (expTerm) {
      result = result.filter((u) =>
        (u.experience || '').toLowerCase() === expTerm ||
        (u.experienceLevel || '').toLowerCase() === expTerm
      );
    }

    // Availability filter (handles 'Available', 'full_time', 'part_time', 'weekends', etc.)
    if (availability && availability !== 'All Availabilities') {
      const availLower = availability.toLowerCase();
      if (availLower === 'available') {
        result = result.filter(
          (u) =>
            u.availability !== 'Busy' &&
            u.availability !== 'busy' &&
            u.availability !== 'In a Team'
        );
      } else {
        result = result.filter((u) => {
          const userAvail = (u.availability || '').toLowerCase();
          return (
            userAvail === availLower ||
            userAvail.replace('_', '-') === availLower.replace('_', '-') ||
            userAvail.replace('-', '_') === availLower.replace('-', '_')
          );
        });
      }
    }

    // Strip passwords before returning
    const total = result.length;
    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 12;
    const paginated = result.slice((page - 1) * limit, page * limit);
    const totalPages = Math.ceil(total / limit) || 1;
    const pagination = { page, limit, total, totalPages };
    const safe = paginated.map(({ password: _pw, ...u }) => u);
    return ok({ users: safe, total, page, pages: totalPages, pagination });
  },

  // GET /users/:id
  getById: async (id) => {
    await delay(200);
    const user = users.find((u) => u._id === id);
    if (!user) mockError('User not found', 404);
    const { password: _pw, ...safe } = user;
    return ok({ user: safe });
  },

  // PUT /users/profile - update current user's profile
  updateProfile: async (data) => {
    await delay(350);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const idx = users.findIndex((u) => u._id === current._id);
    if (idx === -1) mockError('User not found', 404);

    // For FormData support - extract fields we care about
    const updateFields = {};
    if (data instanceof FormData) {
      for (const [key, val] of data.entries()) {
        if (key !== 'avatar') updateFields[key] = val; // skip file upload in mock
      }
    } else {
      Object.assign(updateFields, data);
    }

    // Handle nested links object if passed as JSON string
    if (typeof updateFields.links === 'string') {
      try { updateFields.links = JSON.parse(updateFields.links); } catch {}
    }
    // Handle skills if passed as JSON string
    if (typeof updateFields.skills === 'string') {
      try { updateFields.skills = JSON.parse(updateFields.skills); } catch {}
    }
    // Handle location if passed as JSON string
    if (typeof updateFields.location === 'string') {
      try { updateFields.location = JSON.parse(updateFields.location); } catch {}
    }
    // Handle preferredRoles if passed as JSON string
    if (typeof updateFields.preferredRoles === 'string') {
      try { updateFields.preferredRoles = JSON.parse(updateFields.preferredRoles); } catch {}
    }

    // Merge update into user record
    users[idx] = { ...users[idx], ...updateFields, _id: current._id };
    saveCustomUser(users[idx]); // Persist profile changes to localStorage!
    const { password: _pw, ...safe } = users[idx];
    setMockCurrentUser(safe);
    return ok({ user: safe });
  },

  // DELETE /users/profile
  deleteAccount: async () => {
    await delay(300);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    users = users.filter((u) => u._id !== current._id);
    setMockCurrentUser(null);
    return ok({ message: 'Account deleted' });
  },
};

// ============================================================
// HACKATHONS API
// ============================================================
export const hackathonsAPI = {
  // GET /hackathons - returns approved hackathons (participants) or all (admin)
  getAll: async (params = {}) => {
    await delay(300);
    const current = getMockCurrentUser();
    const isAdmin = current?.role === 'admin';
    const {
      search = '',
      q = '',
      query = '',
      mode = '',
      status = '',
      eventStatus = '',
      city = '',
      limit = 9,
      page = 1,
    } = params;

    // Admins see all; users see approved events + any events submitted by the current user
    let result = isAdmin
      ? [...hackathons]
      : hackathons.filter(
          (h) =>
            (h.status || '').toLowerCase() === 'approved' ||
            (h.approvalStatus || '').toLowerCase() === 'approved' ||
            (current && (h.submittedBy === current._id || h.submittedBy?._id === current._id))
        );

    // 1. Search term (matches title, organizer, college, description, and tags)
    const searchTerm = (q || search || query || '').trim().toLowerCase();
    if (searchTerm) {
      result = result.filter((h) => {
        const title = (h.title || '').toLowerCase();
        const organizer = (h.organizer || '').toLowerCase();
        const college = (h.college || '').toLowerCase();
        const desc = (h.description || '').toLowerCase();
        const tags = Array.isArray(h.tags)
          ? h.tags.map((t) => String(t).toLowerCase())
          : [];
        return (
          title.includes(searchTerm) ||
          organizer.includes(searchTerm) ||
          college.includes(searchTerm) ||
          desc.includes(searchTerm) ||
          tags.some((t) => t.includes(searchTerm))
        );
      });
    }

    // 2. Mode filter (Online, Offline, Hybrid) - case-insensitive
    if (mode && mode !== 'All' && mode !== 'All Modes') {
      const modeTerm = mode.trim().toLowerCase();
      result = result.filter((h) => (h.mode || '').trim().toLowerCase() === modeTerm);
    }

    // 3. Event Status (Upcoming, Ongoing, Completed) - case-insensitive
    if (eventStatus && eventStatus !== 'All' && eventStatus !== 'All Event Statuses') {
      const esTerm = eventStatus.trim().toLowerCase();
      result = result.filter((h) => {
        const rawStatus = h.eventStatus || (
          new Date(h.startDate) > new Date() ? 'Upcoming' :
          new Date(h.endDate) < new Date() ? 'Completed' : 'Ongoing'
        );
        return rawStatus.trim().toLowerCase() === esTerm;
      });
    }

    // 4. City / Location filter
    if (city) {
      const cityTerm = city.trim().toLowerCase();
      result = result.filter((h) => {
        const c = typeof h.location === 'object' ? (h.location?.city || '') : String(h.location || '');
        const s = typeof h.location === 'object' ? (h.location?.state || '') : '';
        const v = typeof h.location === 'object' ? (h.location?.venue || '') : '';
        return (
          c.toLowerCase().includes(cityTerm) ||
          s.toLowerCase().includes(cityTerm) ||
          v.toLowerCase().includes(cityTerm)
        );
      });
    }

    // 5. Admin status / approvalStatus filter
    if (status) {
      const sTerm = status.trim().toLowerCase();
      result = result.filter(
        (h) => (h.status || '').toLowerCase() === sTerm || (h.approvalStatus || '').toLowerCase() === sTerm
      );
    }

    const total = result.length;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 9;
    const paginated = result.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    // Normalize each hackathon object for UI components (HackathonCard, etc.)
    const normalized = paginated.map((h) => {
      const rawMode = (h.mode || 'Online').trim().toLowerCase();
      const formattedMode = rawMode === 'online' ? 'Online' : rawMode === 'offline' ? 'Offline' : 'Hybrid';
      const computedEventStatus = h.eventStatus || (
        new Date(h.startDate) > new Date() ? 'Upcoming' :
        new Date(h.endDate) < new Date() ? 'Completed' : 'Ongoing'
      );
      return {
        ...h,
        mode: formattedMode,
        eventStatus: computedEventStatus,
        teamSize: h.teamSize || { min: h.teamSizeMin || 1, max: h.teamSizeMax || 4 },
        location: typeof h.location === 'object'
          ? h.location
          : { city: h.location || (rawMode === 'online' ? 'Remote' : 'India'), state: '', venue: '' },
      };
    });

    const totalPages = Math.ceil(total / limitNum) || 1;
    const pagination = { page: pageNum, limit: limitNum, total, totalPages };
    return ok({ hackathons: normalized, total, page: pageNum, pages: totalPages, pagination });
  },

  // GET /hackathons/:id
  getById: async (id) => {
    await delay(200);
    const h = hackathons.find((h) => h._id === id);
    if (!h) mockError('Hackathon not found', 404);
    const rawMode = (h.mode || 'Online').trim().toLowerCase();
    const formattedMode = rawMode === 'online' ? 'Online' : rawMode === 'offline' ? 'Offline' : 'Hybrid';
    const computedEventStatus = h.eventStatus || (
      new Date(h.startDate) > new Date() ? 'Upcoming' :
      new Date(h.endDate) < new Date() ? 'Completed' : 'Ongoing'
    );
    const normalized = {
      ...h,
      mode: formattedMode,
      eventStatus: computedEventStatus,
      teamSize: h.teamSize || { min: h.teamSizeMin || 1, max: h.teamSizeMax || 4 },
      location: typeof h.location === 'object'
        ? h.location
        : { city: h.location || (rawMode === 'online' ? 'Remote' : 'India'), state: '', venue: '' },
    };
    return ok({ hackathon: normalized, interestedCount: normalized.interestedCount || 0 });
  },

  // GET /hackathons/my-submissions - hackathons submitted by the current user
  getMySubmissions: async () => {
    await delay(250);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const mine = hackathons.filter((h) => h.submittedBy === current._id);
    return ok({ hackathons: mine, total: mine.length });
  },

  // POST /hackathons - submit a new hackathon (goes to pending)
  create: async (data) => {
    await delay(400);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);

    const fields = {};
    if (data instanceof FormData) {
      for (const [k, v] of data.entries()) { if (k !== 'banner') fields[k] = v; }
    } else {
      Object.assign(fields, data);
    }

    const isUserAdmin = current?.role === 'admin';
    const parsedTeamSize = fields.teamSize
      ? (typeof fields.teamSize === 'string' ? JSON.parse(fields.teamSize) : fields.teamSize)
      : { min: Number(fields.minTeamSize || fields.teamSizeMin) || 1, max: Number(fields.maxTeamSize || fields.teamSizeMax) || 4 };

    const parsedLocation = fields.location
      ? (typeof fields.location === 'string' ? JSON.parse(fields.location) : fields.location)
      : { city: fields.city || '', state: fields.state || '', venue: fields.venue || '' };

    const rawMode = fields.mode || 'Online';
    const formattedMode = rawMode.toLowerCase() === 'online' ? 'Online' : rawMode.toLowerCase() === 'offline' ? 'Offline' : 'Hybrid';

    // In demo mode: submissions are automatically approved so they immediately go live on Explore Hackathons!
    const newH = {
      _id:         newId('hack'),
      title:       fields.title || 'Untitled Hackathon',
      organizer:   fields.organizer || current.name,
      college:     fields.college || '',
      description: fields.description || '',
      mode:        formattedMode,
      status:      'approved',
      approvalStatus: 'Approved',
      eventStatus: 'Upcoming',
      startDate:   fields.startDate || new Date().toISOString(),
      endDate:     fields.endDate || new Date().toISOString(),
      registrationDeadline: fields.registrationDeadline || new Date().toISOString(),
      teamSize:    parsedTeamSize,
      teamSizeMin: parsedTeamSize.min,
      teamSizeMax: parsedTeamSize.max,
      location:    parsedLocation,
      prizePool:   fields.prizePool || '',
      eligibility: fields.eligibility || 'Open to all students',
      tags:        fields.tags ? (typeof fields.tags === 'string' ? JSON.parse(fields.tags) : fields.tags) : [],
      bannerUrl:   null,
      websiteUrl:  fields.officialUrl || fields.websiteUrl || '',
      officialUrl: fields.officialUrl || fields.websiteUrl || '',
      submittedBy: current._id,
      interestedCount: 0,
      createdAt:   new Date().toISOString(),
    };
    hackathons.unshift(newH);
    return ok({ hackathon: newH, message: 'Hackathon submitted and published live to Explore Hackathons!' });
  },

  // PUT /hackathons/:id - update hackathon details
  update: async (id, data) => {
    await delay(300);
    const idx = hackathons.findIndex((h) => h._id === id);
    if (idx === -1) mockError('Hackathon not found', 404);

    const fields = {};
    if (data instanceof FormData) {
      for (const [k, v] of data.entries()) {
        if (k !== 'banner') fields[k] = v;
      }
    } else {
      Object.assign(fields, data);
    }

    if (fields.teamSize && typeof fields.teamSize === 'string') {
      try { fields.teamSize = JSON.parse(fields.teamSize); } catch (_) {}
    }
    if (fields.location && typeof fields.location === 'string') {
      try { fields.location = JSON.parse(fields.location); } catch (_) {}
    }
    if (fields.tags && typeof fields.tags === 'string') {
      try { fields.tags = JSON.parse(fields.tags); } catch (_) {}
    }
    if (fields.mode) {
      const rm = fields.mode.toLowerCase();
      fields.mode = rm === 'online' ? 'Online' : rm === 'offline' ? 'Offline' : 'Hybrid';
    }

    hackathons[idx] = {
      ...hackathons[idx],
      ...fields,
      teamSize: fields.teamSize || hackathons[idx].teamSize,
      teamSizeMin: fields.teamSize?.min || fields.minTeamSize || hackathons[idx].teamSizeMin,
      teamSizeMax: fields.teamSize?.max || fields.maxTeamSize || hackathons[idx].teamSizeMax,
      location: fields.location || hackathons[idx].location,
      websiteUrl: fields.officialUrl || fields.websiteUrl || hackathons[idx].websiteUrl,
      officialUrl: fields.officialUrl || fields.websiteUrl || hackathons[idx].officialUrl,
    };

    return ok({ hackathon: hackathons[idx], message: 'Hackathon details updated successfully!' });
  },

  // PATCH /hackathons/:id/toggle-approval - quick moderation toggle for demo testing
  toggleApproval: async (id) => {
    await delay(200);
    const idx = hackathons.findIndex((h) => h._id === id);
    if (idx === -1) mockError('Hackathon not found', 404);
    const isApproved = (hackathons[idx].approvalStatus || '').toLowerCase() === 'approved';
    const nextApproval = isApproved ? 'Pending' : 'Approved';
    const nextStatus = isApproved ? 'pending' : 'approved';
    hackathons[idx] = {
      ...hackathons[idx],
      approvalStatus: nextApproval,
      status: nextStatus,
    };
    return ok({
      hackathon: hackathons[idx],
      message: `Hackathon moderation status is now "${nextApproval}".`,
    });
  },

  // DELETE /hackathons/:id
  delete: async (id) => {
    await delay(300);
    hackathons = hackathons.filter((h) => h._id !== id);
    return ok({ message: 'Hackathon deleted' });
  },

  // POST /hackathons/:id/interest - toggle interest flag
  toggleInterest: async (id) => {
    await delay(200);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const idx = hackathons.findIndex((h) => h._id === id);
    if (idx === -1) mockError('Hackathon not found', 404);
    const userIdx = users.findIndex((u) => u._id === current._id);
    const interested = users[userIdx].interestedHackathons || [];
    const alreadyIn = interested.includes(id);
    users[userIdx].interestedHackathons = alreadyIn
      ? interested.filter((hid) => hid !== id)
      : [...interested, id];
    hackathons[idx].interestedCount += alreadyIn ? -1 : 1;
    setMockCurrentUser(users[userIdx]);
    return ok({ interested: !alreadyIn, interestedCount: hackathons[idx].interestedCount });
  },
};

// ============================================================
// TEAMS API
// ============================================================
export const teamsAPI = {
  // GET /teams
  getAll: async (params = {}) => {
    await delay(300);
    const {
      hackathonId = '',
      recruiting = '',
      status = '',
      skill = '',
      role = '',
      search = '',
      limit = 20,
      page = 1,
    } = params;
    let result = [...teams];
    if (hackathonId) result = result.filter((t) => (t.hackathonId?._id || t.hackathonId) === hackathonId);
    if (recruiting === 'true' || status === 'Recruiting') {
      result = result.filter((t) => t.isRecruiting || t.status === 'Recruiting');
    }
    if (skill) {
      const sLower = skill.toLowerCase();
      result = result.filter((t) =>
        (t.requiredSkills || []).some((s) => (typeof s === 'string' ? s : s?.name || '').toLowerCase().includes(sLower))
      );
    }
    if (role) {
      const rLower = role.toLowerCase();
      result = result.filter((t) =>
        (t.openPositions || []).some((p) => (p.role || '').toLowerCase().includes(rLower))
      );
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          (t.name || '').toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          (t.requiredSkills || []).some((s) => (typeof s === 'string' ? s : s?.name || '').toLowerCase().includes(q))
      );
    }
    const total = result.length;
    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 20;
    const paginated = result.slice((pageNum - 1) * limitNum, pageNum * limitNum);
    const totalPages = Math.ceil(total / limitNum) || 1;
    const pagination = { page: pageNum, limit: limitNum, total, totalPages };
    return ok({ teams: paginated, total, page: pageNum, pages: totalPages, pagination });
  },

  // GET /teams/:id
  getById: async (id) => {
    await delay(200);
    const team = teams.find((t) => t._id === id);
    if (!team) mockError('Team not found', 404);
    // Attach pending applications for the team leader's view
    const pendingApps = applications.filter(
      (a) => (a.teamId?._id || a.teamId) === id && a.status === 'pending'
    );
    return ok({ team: { ...team, applications: pendingApps } });
  },

  // POST /teams - create a new team
  create: async (data) => {
    await delay(400);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const userObj = { _id: current._id, name: current.name, email: current.email, skills: current.skills || [], avatar: current.avatar || null };
    const newTeam = {
      _id:          newId('team'),
      name:         data.name || 'My Team',
      description:  data.description || '',
      hackathonId:  hackathons.find((h) => h._id === data.hackathonId) || { _id: data.hackathonId, title: 'Unknown Hackathon' },
      leaderId:     userObj,
      memberIds:    [userObj],
      requiredSkills: data.requiredSkills || [],
      openPositions: data.openPositions || [],
      maxSize:      Number(data.maxSize) || 5,
      isRecruiting: data.isRecruiting !== false,
      status:       'Recruiting',
      projectIdea:  data.projectIdea || '',
      githubRepo:   data.githubRepo || '',
      createdAt:    new Date().toISOString(),
      matchScore:   0,
    };
    teams.push(newTeam);
    return ok({ team: newTeam });
  },

  // PUT /teams/:id
  update: async (id, data) => {
    await delay(300);
    const idx = teams.findIndex((t) => t._id === id);
    if (idx === -1) mockError('Team not found', 404);
    teams[idx] = { ...teams[idx], ...data };
    return ok({ team: teams[idx] });
  },

  // DELETE /teams/:id
  delete: async (id) => {
    await delay(300);
    teams = teams.filter((t) => t._id !== id);
    return ok({ message: 'Team deleted' });
  },

  // POST /teams/:id/apply - submit an application
  apply: async (id, data) => {
    await delay(350);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const team = teams.find((t) => t._id === id);
    if (!team) mockError('Team not found', 404);
    // Check if already applied
    const existing = applications.find(
      (a) => (a.teamId?._id || a.teamId) === id && a.applicantId?._id === current._id
    );
    if (existing) mockError('You have already applied to this team.', 409);
    const userObj = { _id: current._id, name: current.name, email: current.email, skills: current.skills || [], avatar: current.avatar || null };
    const newApp = {
      _id:         newId('app'),
      teamId:      { _id: team._id, name: team.name },
      applicantId: userObj,
      leaderId:    team.leaderId?._id || team.leaderId,
      coverLetter: data.coverLetter || '',
      status:      'pending',
      createdAt:   new Date().toISOString(),
    };
    applications.push(newApp);
    // Add a notification to the team leader
    notifications.push({
      _id:         newId('notif'),
      recipientId: team.leaderId?._id || team.leaderId,
      type:        'application',
      title:       `New Application - ${team.name}`,
      message:     `${current.name} applied to join ${team.name}.`,
      read:        false,
      link:        `/teams/${team._id}`,
      createdAt:   new Date().toISOString(),
    });
    return ok({ application: newApp });
  },
};

// ============================================================
// APPLICATIONS API
// ============================================================
export const applicationsAPI = {
  // GET /applications/my - returns sent and received apps for current user
  getMy: async () => {
    await delay(250);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const sent = applications.filter((a) => (a.applicantId?._id || a.applicantId) === current._id);
    const received = applications.filter((a) => {
      const team = teams.find((t) => t._id === (a.teamId?._id || a.teamId));
      return (team?.leaderId?._id || team?.leaderId || a.leaderId) === current._id;
    });
    return ok({
      sentApplications: sent,
      receivedApplications: received,
      total: sent.length + received.length,
    });
  },

  // PATCH /applications/:id - leader accepts or rejects
  updateStatus: async (id, data) => {
    await delay(300);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const idx = applications.findIndex((a) => a._id === id);
    if (idx === -1) mockError('Application not found', 404);
    const normalizedStatus = (data.status || '').toLowerCase();
    applications[idx] = { ...applications[idx], status: normalizedStatus };

    // If accepted, add the applicant to the team's memberIds
    if (normalizedStatus === 'accepted') {
      const app = applications[idx];
      const teamIdx = teams.findIndex((t) => t._id === (app.teamId?._id || app.teamId));
      if (teamIdx !== -1) {
        const applicantUser = users.find((u) => u._id === (app.applicantId?._id || app.applicantId));
        if (applicantUser) {
          const memberObj = { _id: applicantUser._id, name: applicantUser.name, email: applicantUser.email, skills: applicantUser.skills || [], avatar: applicantUser.avatar || null };
          // Avoid duplicates
          const alreadyMember = teams[teamIdx].memberIds.some((m) => (m._id || m) === applicantUser._id);
          if (!alreadyMember) teams[teamIdx].memberIds.push(memberObj);
        }
      }
      // Notify applicant
      notifications.push({
        _id:         newId('notif'),
        recipientId: app.applicantId?._id || app.applicantId,
        type:        'application',
        title:       'Application Accepted!',
        message:     `Congratulations! Your application to ${app.teamId?.name || 'the team'} was accepted.`,
        read:        false,
        link:        `/teams/${app.teamId?._id || app.teamId}`,
        createdAt:   new Date().toISOString(),
      });
    }

    return ok({ application: applications[idx] });
  },
};

// ============================================================
// INVITATIONS API
// ============================================================
export const invitationsAPI = {
  // POST /invitations - team leader sends invitation
  send: async (data) => {
    await delay(300);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const targetUserId = data.recipientId || data.receiverId;
    const team = teams.find((t) => t._id === data.teamId);
    const newInv = {
      _id:         newId('inv'),
      teamId:      team ? { _id: team._id, name: team.name, hackathonId: team.hackathonId } : { _id: data.teamId, name: 'Unknown' },
      senderId:    { _id: current._id, name: current.name, email: current.email, avatar: current.avatar || null },
      recipientId: targetUserId,
      receiverId:  targetUserId,
      roleOffered: data.roleOffered || 'Member',
      message:     data.message || '',
      status:      'pending',
      createdAt:   new Date().toISOString(),
    };
    invitations.push(newInv);
    // Notify recipient
    notifications.push({
      _id:         newId('notif'),
      recipientId: targetUserId,
      type:        'invitation',
      title:       'Team Invitation',
      message:     `${current.name} invited you to join ${newInv.teamId.name}!`,
      read:        false,
      link:        '/dashboard',
      createdAt:   new Date().toISOString(),
    });
    return ok({ invitation: newInv });
  },

  // GET /invitations/my - returns received invitations for current user
  getMy: async () => {
    await delay(250);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const received = invitations.filter((i) => (i.recipientId || i.receiverId) === current._id);
    const sent     = invitations.filter((i) => (i.senderId?._id || i.senderId) === current._id);
    return ok({ received, sent });
  },

  // PATCH /invitations/:id - recipient accepts or declines
  respond: async (id, data) => {
    await delay(300);
    const idx = invitations.findIndex((i) => i._id === id);
    if (idx === -1) mockError('Invitation not found', 404);
    const normalizedStatus = (data.status || '').toLowerCase();
    invitations[idx] = { ...invitations[idx], status: normalizedStatus };

    // If accepted, add recipient to team
    if (normalizedStatus === 'accepted') {
      const inv = invitations[idx];
      const current = getMockCurrentUser();
      const teamIdx = teams.findIndex((t) => t._id === (inv.teamId?._id || inv.teamId));
      if (teamIdx !== -1 && current) {
        const memberObj = { _id: current._id, name: current.name, email: current.email, skills: current.skills || [], avatar: current.avatar || null };
        const alreadyMember = teams[teamIdx].memberIds.some((m) => (m._id || m) === current._id);
        if (!alreadyMember) teams[teamIdx].memberIds.push(memberObj);
      }
    }
    return ok({ invitation: invitations[idx] });
  },
};

// ============================================================
// MATCHING API
// ============================================================

// 5-factor smart matching formula (mirrors matchingService.js):
//   Skills overlap   40%
//   Hackathon shared 25%
//   Role/experience  15%
//   Location match   10%
//   Availability     10%
const computeMatchScore = (user, team) => {
  // 1. Skills overlap (safely handles strings and objects)
  const getSkillStr = (s) => (typeof s === 'string' ? s : (s?.name || '')).toLowerCase();
  const userSkills = new Set((user.skills || []).map(getSkillStr));
  const reqSkills  = (team.requiredSkills || []).map(getSkillStr);
  const overlap    = reqSkills.length > 0
    ? reqSkills.filter((s) => userSkills.has(s)).length / reqSkills.length
    : 0.5; // No required skills → neutral
  const skillScore = overlap * 40;

  // 2. Shared hackathon interest
  const hackId = team.hackathonId?._id || team.hackathonId;
  const interestedIn = (user.interestedHackathons || []).includes(hackId);
  const hackScore = interestedIn ? 25 : 10;

  // 3. Experience level (simple heuristic)
  const expMap = { beginner: 1, intermediate: 2, advanced: 3 };
  const expDiff = Math.abs((expMap[user.experience] || 2) - 2); // compare to "intermediate"
  const expScore = (1 - expDiff / 2) * 15;

  // 4. Location (same city = full points, different = partial)
  const getLocStr = (loc) => {
    if (!loc) return '';
    if (typeof loc === 'string') return loc.toLowerCase();
    return `${loc.city || ''} ${loc.state || ''}`.trim().toLowerCase();
  };
  const teamLocation = getLocStr(team.leaderId?.location);
  const userLocation = getLocStr(user.location);
  const locScore = userLocation && teamLocation && (userLocation.includes(teamLocation) || teamLocation.includes(userLocation)) ? 10 : 5;

  // 5. Availability (full_time = highest)
  const availMap = { full_time: 10, part_time: 7, weekends: 5 };
  const availScore = availMap[user.availability] || 5;

  const total = Math.round(skillScore + hackScore + expScore + locScore + availScore);
  return Math.min(100, Math.max(0, total));
};

export const matchingAPI = {
  // GET /matching/users - best users for a team (used by FindTeammates page)
  getUsersForTeam: async (teamId) => {
    await delay(400);
    const current = getMockCurrentUser();
    const team = teams.find((t) => t._id === teamId);
    if (!team) return ok({ matches: [] });

    const memberIds = (team.memberIds || []).map((m) => m._id || m);
    const candidates = users.filter(
      (u) => u.role !== 'admin' && !memberIds.includes(u._id)
    );

    const matches = candidates.map((u) => {
      const { password: _pw, ...safeUser } = u;
      const score = computeMatchScore(u, team);
      const reqSkills = (team.requiredSkills || []).map((s) => (typeof s === 'string' ? s : s?.name || '').toLowerCase());
      const userSkills = (u.skills || []).map((s) => (typeof s === 'string' ? s : s?.name || '').toLowerCase());
      const matchedSkills = reqSkills.filter((s) => userSkills.includes(s));

      const explanation = [];
      if (matchedSkills.length > 0) {
        explanation.push(`Skills match: ${matchedSkills.slice(0, 3).join(', ')}`);
      }
      if (u.availability) {
        explanation.push(`Availability: ${String(u.availability).replace('_', ' ')}`);
      }
      if (score >= 70) {
        explanation.push('High overall compatibility');
      }

      return {
        user: safeUser,
        matchPercentage: score,
        matchScore: score,
        breakdown: {
          skillScore: Math.round(score * 0.4),
          hackathonScore: Math.round(score * 0.25),
          roleScore: Math.round(score * 0.15),
          locationScore: Math.round(score * 0.1),
          availabilityScore: Math.round(score * 0.1),
        },
        explanation,
      };
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);

    return ok({ matches });
  },

  // GET /matching/teams - best teams for the current user (Dashboard widget)
  getTeamsForUser: async () => {
    await delay(400);
    const current = getMockCurrentUser();
    if (!current) return ok({ matches: [] });

    const freshUser = users.find((u) => u._id === current._id) || current;

    const matches = teams
      .filter((t) => t.isRecruiting)
      .map((t) => {
        const score = t.matchScore !== undefined ? t.matchScore : Math.round(computeMatchScore(freshUser, t));
        const reqSkills = (t.requiredSkills || []).map((s) => (typeof s === 'string' ? s : s?.name || '').toLowerCase());
        const userSkills = (freshUser.skills || []).map((s) => (typeof s === 'string' ? s : s?.name || '').toLowerCase());
        const matchedSkills = reqSkills.filter((s) => userSkills.includes(s));

        const explanation = [];
        if (matchedSkills.length > 0) {
          explanation.push(`Skills match: ${matchedSkills.slice(0, 3).join(', ')}`);
        }
        if (t.hackathonId?.title) {
          explanation.push(`Event: ${t.hackathonId.title}`);
        }
        if (score >= 70) {
          explanation.push('High overall compatibility');
        }

        return {
          team: t,
          matchPercentage: score,
          matchScore: score,
          breakdown: {
            skillScore: Math.round(score * 0.4),
            hackathonScore: Math.round(score * 0.25),
            roleScore: Math.round(score * 0.15),
            locationScore: Math.round(score * 0.1),
            availabilityScore: Math.round(score * 0.1),
          },
          explanation,
        };
      })
      .sort((a, b) => b.matchPercentage - a.matchPercentage)
      .slice(0, 5);

    return ok({ matches });
  },
};

// ============================================================
// CHAT API
// ============================================================
export const chatAPI = {
  // GET /conversations - all conversations for current user
  getConversations: async () => {
    await delay(250);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const mine = conversations.filter((c) => {
      const parts = c.participantIds || c.participants || [];
      return parts.some((p) => (p._id || p) === current._id);
    });
    return ok({ conversations: mine });
  },

  // POST /conversations - get or create a conversation with a participant
  getOrCreate: async (participantId) => {
    await delay(300);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    // Check if conversation already exists
    let conv = conversations.find((c) => {
      const parts = c.participantIds || c.participants || [];
      return (
        parts.some((p) => (p._id || p) === current._id) &&
        parts.some((p) => (p._id || p) === participantId)
      );
    });
    if (!conv) {
      const otherUser = users.find((u) => u._id === participantId);
      const currentUser = users.find((u) => u._id === current._id);
      const userList = [
        { _id: current._id, name: current.name, avatar: current.avatar || null },
        { _id: participantId, name: otherUser?.name || 'Unknown', avatar: otherUser?.avatar || null },
      ];
      conv = {
        _id:            newId('conv'),
        participantIds: userList,
        participants:   userList,
        lastMessage:    'Conversation started',
        lastMessageAt:  new Date().toISOString(),
        updatedAt:      new Date().toISOString(),
      };
      conversations.push(conv);
      messages[conv._id] = [];
    }
    return ok({ conversation: conv });
  },

  // GET /conversations/:id/messages
  getMessages: async (id, params = {}) => {
    await delay(200);
    const conv = conversations.find((c) => c._id === id);
    if (conv) conv.unreadCount = 0;
    const msgs = messages[id] || [];
    return ok({ messages: msgs, total: msgs.length });
  },
};

// ============================================================
// NOTIFICATIONS API
// ============================================================
export const notificationsAPI = {
  // GET /notifications
  getAll: async () => {
    await delay(200);
    const current = getMockCurrentUser();
    if (!current) return ok({ notifications: [], unreadCount: 0 });
    const mine = notifications.filter((n) => n.recipientId === current._id)
                              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const unreadCount = mine.filter((n) => !n.read).length;
    return ok({ notifications: mine, unreadCount });
  },

  // PATCH /notifications/:id/read
  markRead: async (id) => {
    await delay(100);
    notifications = notifications.map((n) =>
      n._id === id ? { ...n, read: true } : n
    );
    return ok({ message: 'Notification marked as read' });
  },

  // PATCH /notifications/read-all
  markAllRead: async () => {
    await delay(150);
    const current = getMockCurrentUser();
    if (!current) return ok({});
    notifications = notifications.map((n) =>
      n.recipientId === current._id ? { ...n, read: true } : n
    );
    return ok({ message: 'All notifications marked as read' });
  },
};

// ============================================================
// REPORTS API
// ============================================================
export const reportsAPI = {
  // POST /reports - file a new report
  create: async (data) => {
    await delay(300);
    const current = getMockCurrentUser();
    if (!current) mockError('Not authenticated', 401);
    const reportedUserObj = users.find((u) => u._id === data.reportedUserId);
    const newReport = {
      _id:          newId('report'),
      reportedBy:   { _id: current._id, name: current.name, email: current.email },
      reportedUser: reportedUserObj
        ? { _id: reportedUserObj._id, name: reportedUserObj.name, email: reportedUserObj.email }
        : { _id: data.reportedUserId, name: 'Unknown User', email: '' },
      reason:       data.reason || 'other',
      description:  data.description || '',
      status:       'pending',
      createdAt:    new Date().toISOString(),
    };
    reports.push(newReport);
    return ok({ report: newReport });
  },
};

// ============================================================
// ADMIN API
// ============================================================
export const adminAPI = {
  // GET /admin/analytics
  getAnalytics: async () => {
    await delay(350);
    const approvedCount = hackathons.filter(
      (h) => (h.approvalStatus || h.status || '').toLowerCase() === 'approved'
    ).length;
    const pendingReportsCount = reports.filter(
      (r) => (r.status || '').toLowerCase() === 'pending'
    ).length;

    const payload = {
      kpis: {
        totalUsers:         users.filter((u) => u.role !== 'admin').length,
        totalHackathons:    approvedCount,
        totalTeams:         teams.length,
        pendingReports:     pendingReportsCount,
      },
      skillsChart: {
        inDemand: [
          { skill: 'React',      demand: 3 },
          { skill: 'Python',     demand: 3 },
          { skill: 'TensorFlow', demand: 2 },
          { skill: 'Node.js',    demand: 2 },
          { skill: 'Docker',     demand: 2 },
          { skill: 'Solidity',   demand: 1 },
          { skill: 'Go',         demand: 1 },
          { skill: 'Figma',      demand: 1 },
        ],
        available: [
          { skill: 'React',      available: 5 },
          { skill: 'Python',     available: 4 },
          { skill: 'TensorFlow', available: 3 },
          { skill: 'Node.js',    available: 3 },
          { skill: 'Docker',     available: 2 },
          { skill: 'Go',         available: 2 },
          { skill: 'SQL',        available: 2 },
          { skill: 'Figma',      available: 1 },
        ],
      },
      hackathonStats: [
        { status: 'Approved', total: 4, online: 1, offline: 2, hybrid: 1 },
        { status: 'Pending',  total: 3, online: 1, offline: 1, hybrid: 1 },
      ],
      recruitmentFunnel: {
        applications: [
          { _id: 'Pending',  count: applications.filter((a) => (a.status || '').toLowerCase() === 'pending').length },
          { _id: 'Accepted', count: applications.filter((a) => (a.status || '').toLowerCase() === 'accepted').length },
          { _id: 'Rejected', count: applications.filter((a) => (a.status || '').toLowerCase() === 'rejected').length },
        ],
        totalMembers: teams.reduce((acc, t) => acc + (t.memberIds?.length || 0), 0),
      },
    };
    // Self-reference so callers can access either res.data.data.kpis or res.data.data.analytics.kpis
    payload.analytics = payload;
    return ok(payload);
  },

  // GET /admin/hackathons/pending
  getPendingHackathons: async () => {
    await delay(300);
    const pending = hackathons.filter(
      (h) => (h.approvalStatus || h.status || '').toLowerCase() === 'pending'
    );
    // Populate submittedBy with user object and ensure officialUrl is set
    const populated = pending.map((h) => ({
      ...h,
      officialUrl: h.officialUrl || h.websiteUrl || 'https://example.com',
      submittedBy: users.find((u) => u._id === (h.submittedBy?._id || h.submittedBy)) || h.submittedBy,
    }));
    return ok({ hackathons: populated, total: populated.length });
  },

  // PATCH /admin/hackathons/:id/moderate - approve or reject
  moderateHackathon: async (id, data) => {
    await delay(300);
    const idx = hackathons.findIndex((h) => h._id === id);
    if (idx === -1) mockError('Hackathon not found', 404);
    const isApproved = (data.status || '').toLowerCase() === 'approved';
    hackathons[idx] = {
      ...hackathons[idx],
      status:         isApproved ? 'approved' : 'rejected',
      approvalStatus: isApproved ? 'Approved' : 'Rejected',
      adminNote:      data.rejectionReason || data.note || '',
    };
    // Notify the submitter
    const hack = hackathons[idx];
    const subId = hack.submittedBy?._id || hack.submittedBy;
    notifications.push({
      _id:         newId('notif'),
      recipientId: subId,
      type:        'system',
      title:       `Hackathon ${isApproved ? 'Approved' : 'Rejected'}`,
      message:     `Your submission "${hack.title}" was ${hack.approvalStatus} by admin.${hack.adminNote ? ` Note: ${hack.adminNote}` : ''}`,
      read:        false,
      link:        '/hackathons',
      createdAt:   new Date().toISOString(),
    });
    return ok({ hackathon: hackathons[idx] });
  },

  // GET /admin/users - all users with optional search/filter
  getUsers: async (params = {}) => {
    await delay(300);
    const { search = '', role = '', page = 1, limit = 20 } = params;
    let result = [...users];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }
    if (role) result = result.filter((u) => u.role === role);
    const total = result.length;
    const paginated = result.slice((page - 1) * limit, page * limit).map(({ password: _pw, ...u }) => u);
    return ok({ users: paginated, total });
  },

  // GET /admin/reports
  getReports: async () => {
    await delay(300);
    const populated = reports.map((r) => ({
      ...r,
      targetType: r.targetType || 'User',
      reporterId: r.reporterId || r.reportedBy,
      reportedBy: r.reportedBy || r.reporterId,
    }));
    return ok({ reports: populated, total: populated.length });
  },

  // PATCH /admin/reports/:id - resolve a report
  resolveReport: async (id, data) => {
    await delay(300);
    const idx = reports.findIndex((r) => r._id === id);
    if (idx === -1) mockError('Report not found', 404);
    reports[idx] = { ...reports[idx], status: data.status || 'Resolved', adminNote: data.note || '' };
    return ok({ report: reports[idx] });
  },
};

// ── Default export (for convenience) ─────────────────────────
export default {
  authAPI,
  usersAPI,
  hackathonsAPI,
  teamsAPI,
  applicationsAPI,
  invitationsAPI,
  matchingAPI,
  chatAPI,
  notificationsAPI,
  reportsAPI,
  adminAPI,
};

