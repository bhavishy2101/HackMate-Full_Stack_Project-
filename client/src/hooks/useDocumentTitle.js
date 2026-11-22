// ============================================================
// useDocumentTitle HOOK
// Dynamically updates the browser tab title.
// Called in every page component for proper SEO/UX.
// Usage: useDocumentTitle('Explore Hackathons')
//   → Sets: "Explore Hackathons | HackMate"
// ============================================================
import { useEffect } from 'react';

const useDocumentTitle = (title) => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title  = title ? `${title} | HackMate` : 'HackMate | Find Your Team. Build Something Amazing.';
    return () => { document.title = prevTitle; }; // Restore on unmount
  }, [title]);
};

export default useDocumentTitle;
