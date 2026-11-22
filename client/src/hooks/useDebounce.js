// ============================================================
// useDebounce HOOK
// Delays updating a value until the user stops typing.
// Used in search inputs to reduce unnecessary API calls.
// Usage: const debouncedQuery = useDebounce(searchQuery, 500)
// ============================================================
import { useState, useEffect } from 'react';

const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer); // Cleanup on each change
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
