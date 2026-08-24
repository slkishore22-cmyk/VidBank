import React from 'react';
import { PlusCircle, BookmarkCheck } from 'lucide-react';

export function Navigation({ activeTab, setActiveTab, titleCount = 0, thumbnailCount = 0 }) {
  const totalCount = titleCount + thumbnailCount;

  return (
    <div className="web-nav-tabs" role="navigation" aria-label="Main Web Navigation">
      <button
        type="button"
        className={`web-nav-btn ${activeTab === 'add' ? 'active' : ''}`}
        onClick={() => setActiveTab('add')}
      >
        <PlusCircle size={18} />
        <span>Add Reference</span>
      </button>

      <button
        type="button"
        className={`web-nav-btn ${activeTab === 'bank' ? 'active' : ''}`}
        onClick={() => setActiveTab('bank')}
      >
        <BookmarkCheck size={18} />
        <span>The Bank</span>
        <span className="badge-count">{totalCount}</span>
      </button>
    </div>
  );
}
