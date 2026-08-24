import React, { useState, useEffect } from 'react';
import { getEntriesByCategory, deleteEntry } from '../services/db';
import { EntryDetailModal } from './EntryDetailModal';
import { Type, Image as ImageIcon, Trash2, ChevronRight, Layers, MessageSquareText } from 'lucide-react';

export function BankView({ onCountsUpdated }) {
  // Top Segmented Tab ('title' | 'thumbnail')
  const [activeCategory, setActiveCategory] = useState('title');
  
  const [entries, setEntries] = useState([]);
  const [titleCount, setTitleCount] = useState(0);
  const [thumbnailCount, setThumbnailCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal detail view
  const [selectedEntry, setSelectedEntry] = useState(null);

  const loadData = async (cat = activeCategory) => {
    setLoading(true);
    try {
      // Query database strictly for category
      const data = await getEntriesByCategory(cat);
      setEntries(data);

      // Fetch count for both categories
      const titles = await getEntriesByCategory('title');
      const thumbnails = await getEntriesByCategory('thumbnail');
      
      setTitleCount(titles.length);
      setThumbnailCount(thumbnails.length);

      if (onCountsUpdated) {
        onCountsUpdated(titles.length, thumbnails.length);
      }
    } catch (err) {
      console.error('Failed to load bank entries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(activeCategory);
  }, [activeCategory]);

  const handleDelete = async (id) => {
    try {
      await deleteEntry(id);
      await loadData(activeCategory);
    } catch (err) {
      console.error('Delete entry failed:', err);
    }
  };

  const formatDateShort = (isoString) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bank-view-container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Header Controls with Category Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '-0.5px' }}>
            The Bank Library
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Strictly separated reference entries with multiple peer videos & strategy notes
          </p>
        </div>

        {/* Top Segmented Tabs */}
        <div className="segmented-control" role="tablist" aria-label="Bank Reference Categories">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'title'}
            className={`segmented-tab ${activeCategory === 'title' ? 'active' : ''}`}
            onClick={() => setActiveCategory('title')}
          >
            <Type size={16} />
            <span>Title Bank</span>
            <span className="tab-count">{titleCount}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'thumbnail'}
            className={`segmented-tab ${activeCategory === 'thumbnail' ? 'active' : ''}`}
            onClick={() => setActiveCategory('thumbnail')}
          >
            <ImageIcon size={16} />
            <span>Thumbnail Bank</span>
            <span className="tab-count">{thumbnailCount}</span>
          </button>
        </div>
      </div>

      {/* Grid Content */}
      {loading ? (
        <div className="empty-state">
          <div className="empty-title" style={{ fontSize: '16px', color: 'var(--text-secondary)' }}>
            Loading references...
          </div>
        </div>
      ) : entries.length === 0 ? (
        /* Empty States per tab */
        <div className="empty-state">
          <div className="empty-icon">
            {activeCategory === 'title' ? <Type size={32} /> : <ImageIcon size={32} />}
          </div>
          <div className="empty-title">
            {activeCategory === 'title'
              ? 'No title references saved yet'
              : 'No thumbnail references saved yet'}
          </div>
          <div className="empty-subtitle">
            {activeCategory === 'title'
              ? 'Use the Add Reference tab to pair your video with title inspiration from competitor videos.'
              : 'Use the Add Reference tab to save thumbnail ideas and compare your designs side by side.'}
          </div>
        </div>
      ) : (
        /* Multi-column Grid for Web Browsers */
        <div className="entries-grid">
          {entries.map((entry) => {
            const peers = Array.isArray(entry.peer_videos) && entry.peer_videos.length > 0
              ? entry.peer_videos
              : [{ peer_video_id: entry.peer_video_id, peer_title: entry.peer_title, peer_thumbnail_url: entry.peer_thumbnail_url, peer_url: entry.peer_url }];

            const primaryPeer = peers[0];

            return (
              <div
                key={entry.id}
                className="comparison-card"
                onClick={() => setSelectedEntry(entry)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedEntry(entry)}
              >
                <div className="comparison-grid">
                  {/* Your Video */}
                  <div className="comparison-item">
                    <span className="comparison-label">Your Video</span>
                    <img
                      src={entry.original_thumbnail_url}
                      alt={entry.original_title}
                      className="comparison-thumb"
                      onError={(e) => {
                        e.target.src = `https://img.youtube.com/vi/${entry.original_video_id}/hqdefault.jpg`;
                      }}
                    />
                    <span className="comparison-item-title">{entry.original_title}</span>
                  </div>

                  {/* Primary Peer Video */}
                  <div className="comparison-item">
                    <span className="comparison-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>Peer Reference</span>
                      {peers.length > 1 && (
                        <span style={{ fontSize: '10px', backgroundColor: 'var(--surface-tertiary)', padding: '1px 5px', borderRadius: '4px', textTransform: 'none' }}>
                          +{peers.length - 1} more
                        </span>
                      )}
                    </span>
                    <img
                      src={primaryPeer.peer_thumbnail_url}
                      alt={primaryPeer.peer_title}
                      className="comparison-thumb"
                      onError={(e) => {
                        e.target.src = `https://img.youtube.com/vi/${primaryPeer.peer_video_id}/hqdefault.jpg`;
                      }}
                    />
                    <span className="comparison-item-title">{primaryPeer.peer_title}</span>
                  </div>
                </div>

                {/* Display Strategy Comment / Notes if present */}
                {entry.notes && (
                  <div style={{
                    backgroundColor: 'var(--surface-secondary)',
                    borderRadius: '8px',
                    padding: '8px 12px',
                    fontSize: '12px',
                    color: 'var(--text-primary)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '6px',
                    lineHeight: '1.4',
                  }}>
                    <MessageSquareText size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--text-secondary)' }} />
                    <span style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      fontStyle: 'italic',
                    }}>
                      "{entry.notes}"
                    </span>
                  </div>
                )}

                {/* Footer info & delete button */}
                <div className="comparison-footer">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="created-date">Saved {formatDateShort(entry.created_at)}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>•</span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Layers size={12} />
                      {peers.length} peer{peers.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-tertiary)',
                        cursor: 'pointer',
                        padding: '4px',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm('Delete this saved reference entry?')) {
                          handleDelete(entry.id);
                        }
                      }}
                      title="Delete Entry"
                    >
                      <Trash2 size={16} />
                    </button>
                    <ChevronRight size={18} color="var(--text-tertiary)" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Entry Detail Modal */}
      {selectedEntry && (
        <EntryDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
