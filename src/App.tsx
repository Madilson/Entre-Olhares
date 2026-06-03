import { useState, useEffect } from 'react';
import MainDashboard from './components/MainDashboard';
import SecureReader from './components/SecureReader';
import GuestReaderPortal from './components/GuestReaderPortal';
import { SecuritySettings } from './types';

export default function App() {
  const [readingDoc, setReadingDoc] = useState<{
    title: string;
    content: string;
    settings: SecuritySettings;
    isGuest?: boolean;
  } | null>(null);

  // Guest reader URL state tracking
  const [guestDocId, setGuestDocId] = useState<string | null>(null);
  const [initialChapterIdx, setInitialChapterIdx] = useState<number | null>(null);

  // Extract user context email from session metadata
  const userEmail = "";

  // Check URL parameters on mount to route directly to guest portal if a document link is shared
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const idParam = params.get('id') || params.get('docId');
      const chapterParam = params.get('chapter');

      if (idParam) {
        setGuestDocId(idParam);
        if (chapterParam) {
          const chNum = parseInt(chapterParam, 10);
          if (!isNaN(chNum)) {
            // Assuming 1-based parameter input (e.g. ?chapter=1) converted to 0-based indices
            setInitialChapterIdx(chNum - 1);
          }
        }
      }
    } catch (e) {
      console.error("Error parsing security URL configuration parameters", e);
    }
  }, []);

  return (
    <div className="w-full min-h-screen bg-[#0F1113] font-sans antialiased text-slate-200">
      {readingDoc ? (
        <SecureReader
          title={readingDoc.title}
          content={readingDoc.content}
          settings={readingDoc.settings}
          isGuest={readingDoc.isGuest}
          onBack={() => {
            // If in guest mode, returning back will show the Guest portal again
            setReadingDoc(null);
            // Refresh window search or state to prevent accidental double reads
          }}
        />
      ) : guestDocId ? (
        <GuestReaderPortal
          id={guestDocId}
          initialChapterIndex={initialChapterIdx}
          onSelectReading={(title, content, settings) => {
            setReadingDoc({ title, content, settings, isGuest: true });
          }}
        />
      ) : (
        <MainDashboard
          userEmail={userEmail}
          onStartReading={(title, content, settings) => {
            setReadingDoc({ title, content, settings, isGuest: false });
          }}
        />
      )}
    </div>
  );
}
