import { useEffect } from 'react';
import { withSite } from '../services/pageTitle';

// Sets the tab title once a page knows its subject ("Aura · BOOKIA").
export function usePageTitle(title) {
  useEffect(() => {
    if (title) document.title = withSite(title);
  }, [title]);
}
