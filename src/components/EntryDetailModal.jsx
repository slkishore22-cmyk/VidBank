import React from 'react';
import { X, ExternalLink, Trash2, Calendar, Type, Image as ImageIcon, Layers, MessageSquareText } from 'lucide-react';

export function EntryDetailModal({ entry, onClose, onDelete }) {
  if (!entry) return null;

  const isTitle = entry.category === 'title';

  const peerList = Array.isArray(entry.peer_videos) && entry.peer_videos.length > 0
    ? entry.peer_videos
    : [{ peer_video_id: entry.peer_video_id, peer_title: entry.peer_title, peer_thumbnail_url: entry.peer_thumbnail_url, peer_url: entry.peer_url }];

  const handleOpenUrl = (url) => {
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog" style={{ maxWidth: '800px' }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className={`badge ${isTitle ? 'badge-title' : 'badge-thumbnail'}`}>
              {isTitle ? <Type size={14} /> : <ImageIcon size={14} />}
              {isTitle ? 'Title Reference Entry' : 'Thumbnail Reference Entry'}
            </span>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Layers size={14} />
              {peerList.length} Peer Video Reference{peerList.length > 1 ? 's' : ''}
            </span>
          </div>

          <button type="button" className="btn-close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <Calendar size={14} />
          <span>Saved on {formatDate(entry.created_at)}</span>
        </div>

        {/* Display R&D Strategy Notes / Comment if present */}
        {entry.notes && (
          <div style={{
            backgroundColor: 'var(--surface-secondary)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-m)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}>
            <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MessageSquareText size={15} />
              <span>R&D Strategy Notes / Comment</span>
            </div>
            <div style={{ fontSize: '15px', color: 'var(--text-primary)', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
              {entry.notes}
            </div>
          </div>
        )}

        {/* Original Video Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="section-title" style={{ marginBottom: 0 }}>Your Original Video</div>
          <div className="card" style={{ borderStyle: 'dashed' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '16px' }}>
              <img
                src={entry.original_thumbnail_url}
                alt={entry.original_title}
                className="video-preview-image"
                style={{ height: '100%', minHeight: '124px' }}
                onError={(e) => {
                  e.target.src = `https://img.youtube.com/vi/${entry.original_video_id}/hqdefault.jpg`;
                }}
              />
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div className="card-title" style={{ fontSize: '16px' }}>{entry.original_title}</div>
                </div>
                
                <div style={{ marginTop: '12px' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ width: 'max-content' }}
                    onClick={() => handleOpenUrl(entry.original_url)}
                  >
                    <span>Open Original in YouTube</span>
                    <ExternalLink size={15} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Peer References Collection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '10px' }}>
          <div className="section-title" style={{ marginBottom: 0 }}>
            Inspiration Peer Videos ({peerList.length})
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {peerList.map((peer, idx) => (
              <div key={idx} className="card">
                <img
                  src={peer.peer_thumbnail_url}
                  alt={peer.peer_title}
                  className="video-preview-image"
                  onError={(e) => {
                    e.target.src = `https://img.youtube.com/vi/${peer.peer_video_id}/hqdefault.jpg`;
                  }}
                />
                <div className="card-body" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: 'calc(100% - 135px)' }}>
                  <div>
                    <span className="comparison-label">Peer Reference #{idx + 1}</span>
                    <div className="card-title" style={{ marginTop: '4px', fontSize: '14px' }}>
                      {peer.peer_title}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ marginTop: '12px', padding: '8px 12px', fontSize: '13px' }}
                    onClick={() => handleOpenUrl(peer.peer_url)}
                  >
                    <span>Open in YouTube</span>
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delete Action */}
        <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-light)', paddingTop: '16px' }}>
          <button
            type="button"
            className="btn-danger-outline"
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this saved reference entry?')) {
                onDelete(entry.id);
                onClose();
              }
            }}
          >
            <Trash2 size={16} />
            <span>Delete Reference Entry</span>
          </button>
        </div>
      </div>
    </div>
  );
}
