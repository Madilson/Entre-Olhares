import { useState } from 'react';
import MainDashboard from './components/MainDashboard';
import SecureReader from './components/SecureReader';
import { SecuritySettings } from './types';

export default function App() {
  const [readingDoc, setReadingDoc] = useState<{
    title: string;
    content: string;
    settings: SecuritySettings;
  } | null>(null);

  // Extracted user context email from session metadata
  const userEmail = "madilsonword@gmail.com";

  return (
    <div className="w-full min-h-screen bg-[#0F1113] font-sans antialiased text-slate-200">
      {readingDoc ? (
        <SecureReader
          title={readingDoc.title}
          content={readingDoc.content}
          settings={readingDoc.settings}
          onBack={() => setReadingDoc(null)}
        />
      ) : (
        <MainDashboard
          userEmail={userEmail}
          onStartReading={(title, content, settings) => {
            setReadingDoc({ title, content, settings });
          }}
        />
      )}
    </div>
  );
}
