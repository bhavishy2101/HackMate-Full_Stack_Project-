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
    case 'Advanced':     return 'bg-green-100 text-green-800';
    case 'Intermediate': return 'bg-blue-100 text-blue-800';
    case 'Beginner':     return 'bg-gray-100 text-gray-700';
    default:             return 'bg-gray-100 text-gray-700';
  }
};

/**
 * getStatusColor - Returns Tailwind badge color for team/application status
 */
export const getStatusColor = (status = '') => {
  if (!status) return 'bg-slate-100 text-slate-700 border border-slate-200';
  const normalized = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  const colors = {
    Recruiting:   'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Full:         'bg-amber-50 text-amber-700 border border-amber-200',
    Closed:       'bg-slate-100 text-slate-700 border border-slate-200',
    Pending:      'bg-amber-50 text-amber-700 border border-amber-200',
    Accepted:     'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Rejected:     'bg-rose-50 text-rose-700 border border-rose-200',
    Declined:     'bg-rose-50 text-rose-700 border border-rose-200',
    Approved:     'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Upcoming:     'bg-indigo-50 text-indigo-700 border border-indigo-200',
    Ongoing:      'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Completed:    'bg-slate-100 text-slate-700 border border-slate-200',
    Available:    'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Busy:         'bg-amber-50 text-amber-700 border border-amber-200',
    'In a team':  'bg-indigo-50 text-indigo-700 border border-indigo-200',
  };
  return colors[normalized] || colors[status] || 'bg-slate-100 text-slate-700 border border-slate-200';
};

/**
 * getMatchScoreColor - Returns color class based on match percentage
 */
export const getMatchScoreColor = (score) => {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-blue-600';
  if (score >= 40) return 'text-yellow-600';
  return 'text-gray-500';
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
