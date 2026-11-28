// ============================================================
// CLIENT-SIDE UTILITY HELPERS
// date formatters, Cloudinary URL optimizer, validators, etc.
// ============================================================

/**
 * formatDate - Formats a date string for display.
 * @param {string|Date} date
 * @param {object} options - Intl.DateTimeFormat options
 */
export const formatDate = (date, options = {}) => {
  if (!date) return 'TBA';
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric', month: 'long', day: 'numeric',
    ...options,
  }).format(new Date(date));
};

/**
 * formatRelativeTime - Returns a relative time string (e.g. "2 hours ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return '';
  const diff   = Date.now() - new Date(date).getTime();
  const mins   = Math.floor(diff / 60000);
  const hours  = Math.floor(diff / 3600000);
  const days   = Math.floor(diff / 86400000);

  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 7)  return `${days}d ago`;
  return formatDate(date, { year: 'numeric', month: 'short', day: 'numeric' });
};

/**
 * optimizeCloudinaryUrl - Injects f_auto,q_auto,w_<width> transformations
 * into a Cloudinary URL for automatic format and quality optimization.
 * @param {string} url - Original Cloudinary secure_url
 * @param {number} width - Desired image width (default 400)
 */
export const optimizeCloudinaryUrl = (url, width = 400) => {
  if (!url || !url.includes('cloudinary.com')) return url;
  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
};

/**
 * getInitials - Returns 1-2 capital letters from a name for avatar fallback.
 * @param {string} name
 */
export const getInitials = (name = '') => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * getSkillLevelColor - Returns Tailwind color classes for skill badges
 */
export const getSkillLevelColor = (level) => {
  switch (level) {
    case 'Advanced':     return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
    case 'Intermediate': return 'bg-orange-500/10 text-orange-400 border border-orange-500/30';
    case 'Beginner':     return 'bg-zinc-800 text-zinc-300 border border-zinc-700';
    default:             return 'bg-zinc-800 text-zinc-300 border border-zinc-700';
  }
};

/**
 * getStatusColor - Returns Tailwind badge color for team/application status
 */
export const getStatusColor = (status = '') => {
  if (!status) return 'bg-zinc-800 text-zinc-300 border border-zinc-700';
  const normalized = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  const colors = {
    Recruiting:   'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    Full:         'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    Closed:       'bg-zinc-800 text-zinc-400 border border-zinc-700',
    Pending:      'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    Accepted:     'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    Rejected:     'bg-rose-500/10 text-rose-400 border border-rose-500/30',
    Declined:     'bg-rose-500/10 text-rose-400 border border-rose-500/30',
    Approved:     'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    Upcoming:     'bg-orange-500/10 text-orange-400 border border-orange-500/30',
    Ongoing:      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    Completed:    'bg-zinc-800 text-zinc-400 border border-zinc-700',
    Available:    'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    Busy:         'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    'In a team':  'bg-orange-500/10 text-orange-400 border border-orange-500/30',
  };
  return colors[normalized] || colors[status] || 'bg-zinc-800 text-zinc-300 border border-zinc-700';
};

/**
 * getMatchScoreColor - Returns color class based on match percentage
 */
export const getMatchScoreColor = (score) => {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-orange-400';
  if (score >= 40) return 'text-amber-400';
  return 'text-zinc-500';
};

/**
 * truncateText - Truncates text to maxLength with ellipsis
 */
export const truncateText = (text = '', maxLength = 150) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
};

/**
 * extractApiError - Extracts a readable error message from an axios error
 */
export const extractApiError = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.errors?.[0]?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
};
