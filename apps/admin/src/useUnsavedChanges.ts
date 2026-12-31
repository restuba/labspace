import { useCallback, useEffect, useRef } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router';

// Asks before leaving a page with unsaved edits: a confirm dialog for links
// inside the dashboard, the browser's own prompt for closing or reloading.
// Returns allowLeave(), for navigating away right after a successful save
// (the form only reports itself clean on the next render).
export const useUnsavedChanges = (dirty: boolean) => {
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  const blocker = useBlocker(useCallback(() => dirtyRef.current, []));

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    // eslint-disable-next-line no-alert -- a native confirm is all this needs
    if (window.confirm('You have unsaved changes. Leave this page anyway?')) blocker.proceed();
    else blocker.reset();
  }, [blocker]);

  useBeforeUnload(useCallback((event: BeforeUnloadEvent) => {
    if (dirtyRef.current) event.preventDefault();
  }, []));

  return useCallback(() => {
    dirtyRef.current = false;
  }, []);
};
