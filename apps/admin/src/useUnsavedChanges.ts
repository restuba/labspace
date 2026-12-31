import { useCallback, useEffect } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router';

// Asks before leaving a page with unsaved edits: a confirm dialog for links
// inside the dashboard, the browser's own prompt for closing or reloading.
export const useUnsavedChanges = (dirty: boolean) => {
  const blocker = useBlocker(dirty);

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    // eslint-disable-next-line no-alert -- a native confirm is all this needs
    if (window.confirm('You have unsaved changes. Leave this page anyway?')) blocker.proceed();
    else blocker.reset();
  }, [blocker]);

  useBeforeUnload(useCallback((event: BeforeUnloadEvent) => {
    if (dirty) event.preventDefault();
  }, [dirty]));
};
