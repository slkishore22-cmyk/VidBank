import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { AddFlow } from './components/AddFlow';
import { BankView } from './components/BankView';
import { getCategoryCounts } from './services/db';
import { BookmarkCheck } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState('add'); // 'add' | 'bank'
  const [titleCount, setTitleCount] = useState(0);
  const [thumbnailCount, setThumbnailCount] = useState(0);

  const refreshCounts = async () => {
    try {
      const counts = await getCategoryCounts();
      setTitleCount(counts.title);
      setThumbnailCount(counts.thumbnail);
    } catch (err) {
      console.error('Failed to load category counts:', err);
    }
  };

  useEffect(() => {
    refreshCounts();
  }, [activeTab]);

  return (
    <div id="root">
      {/* Web Application Header */}
      <header className="web-header">
        <div className="web-header-inner">
          <div className="brand" onClick={() => setActiveTab('add')} role="button" tabIndex={0}>
            <div className="brand-icon">
              <BookmarkCheck size={22} strokeWidth={2.4} />
            </div>
            <div>
              <h1 className="brand-title">VidBank</h1>
              <p className="brand-subtitle">YouTube R&D Reference Library</p>
            </div>
          </div>

          {/* Header Navigation Bar */}
          <Navigation
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            titleCount={titleCount}
            thumbnailCount={thumbnailCount}
          />
        </div>
      </header>

      {/* Main Web App Workspace */}
      <main className="web-app-container">
        <div className="app-content">
          {activeTab === 'add' ? (
            <AddFlow onSavedSuccess={refreshCounts} />
          ) : (
            <BankView
              onCountsUpdated={(titleC, thumbC) => {
                setTitleCount(titleC);
                setThumbnailCount(thumbC);
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
