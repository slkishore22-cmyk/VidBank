import React, { useState } from 'react';
import { fetchVideoMetadata, extractVideoId } from '../services/youtube';
import { addEntry } from '../services/db';
import { Plus, CheckCircle2, AlertCircle, RefreshCw, Type, Image as ImageIcon, Sparkles, Trash2, Layers, MessageSquareText } from 'lucide-react';

export function AddFlow({ onSavedSuccess }) {
  // Step 1 State: Original Video
  const [originalUrlInput, setOriginalUrlInput] = useState('');
  const [originalMeta, setOriginalMeta] = useState(null); // { videoId, title, thumbnailUrl, url }
  const [loadingOriginal, setLoadingOriginal] = useState(false);
  const [originalError, setOriginalError] = useState('');

  // Step 2 State: Category Selection & Comment/Notes
  const [selectedCategory, setSelectedCategory] = useState(null); // 'title' | 'thumbnail' | null
  const [notesInput, setNotesInput] = useState(''); // Comment/Notes

  // Step 3 State: Multiple Peer Video References
  const [peerUrlInput, setPeerUrlInput] = useState('');
  const [peerVideosList, setPeerVideosList] = useState([]); // Array of peer objects
  const [loadingPeer, setLoadingPeer] = useState(false);
  const [peerError, setPeerError] = useState('');

  // Save state & Toast
  const [isSaving, setIsSaving] = useState(false);
  const [successToast, setSuccessToast] = useState('');

  // Submit Step 1 (Original Video)
  const handleOriginalSubmit = async (e) => {
    if (e) e.preventDefault();
    setOriginalError('');
    setOriginalMeta(null);
    setSelectedCategory(null);
    setNotesInput('');
    setPeerVideosList([]);
    setPeerUrlInput('');
    setPeerError('');

    const input = originalUrlInput.trim();
    if (!input) {
      setOriginalError('Please enter a YouTube video URL.');
      return;
    }

    const videoId = extractVideoId(input);
    if (!videoId) {
      setOriginalError('Invalid YouTube URL. Supported formats: watch?v=, youtu.be/, shorts/, or 11-char ID.');
      return;
    }

    setLoadingOriginal(true);
    try {
      const meta = await fetchVideoMetadata(input);
      setOriginalMeta(meta);
    } catch (err) {
      setOriginalError(err.message || 'Could not fetch video metadata. Please check the link or connection.');
    } finally {
      setLoadingOriginal(false);
    }
  };

  // Submit Step 3: Add a Peer Video to the collection
  const handleAddPeerSubmit = async (e) => {
    if (e) e.preventDefault();
    setPeerError('');

    const input = peerUrlInput.trim();
    if (!input) {
      setPeerError('Please enter a peer/reference video URL.');
      return;
    }

    const videoId = extractVideoId(input);
    if (!videoId) {
      setPeerError('Invalid YouTube URL for peer video.');
      return;
    }

    // Prevent duplicate peer video added in same session
    if (peerVideosList.some(p => p.peer_video_id === videoId)) {
      setPeerError('This peer video reference has already been added to the list.');
      return;
    }

    setLoadingPeer(true);
    try {
      const meta = await fetchVideoMetadata(input);
      const newPeerObj = {
        peer_video_id: meta.videoId,
        peer_title: meta.title,
        peer_thumbnail_url: meta.thumbnailUrl,
        peer_url: meta.url,
      };

      setPeerVideosList(prev => [...prev, newPeerObj]);
      setPeerUrlInput(''); // Clear input for next link
    } catch (err) {
      setPeerError(err.message || 'Could not fetch peer video metadata.');
    } finally {
      setLoadingPeer(false);
    }
  };

  // Remove individual peer card
  const handleRemovePeer = (index) => {
    setPeerVideosList(prev => prev.filter((_, i) => i !== index));
  };

  // Final Save Action
  const handleSaveEntry = async () => {
    if (!originalMeta || peerVideosList.length === 0 || !selectedCategory) return;

    setIsSaving(true);
    try {
      await addEntry({
        category: selectedCategory,
        notes: notesInput.trim(),
        original_video_id: originalMeta.videoId,
        original_title: originalMeta.title,
        original_thumbnail_url: originalMeta.thumbnailUrl,
        original_url: originalMeta.url,
        peer_videos: peerVideosList,
      });

      const catName = selectedCategory === 'title' ? 'Title' : 'Thumbnail';
      setSuccessToast(`Saved reference with ${peerVideosList.length} peer video(s) to "${catName}" Bank!`);
      
      if (onSavedSuccess) onSavedSuccess();

      // Reset Form for next entry
      setTimeout(() => {
        setOriginalUrlInput('');
        setOriginalMeta(null);
        setSelectedCategory(null);
        setNotesInput('');
        setPeerUrlInput('');
        setPeerVideosList([]);
        setSuccessToast('');
      }, 1800);
    } catch (err) {
      console.error('Save error:', err);
      setPeerError('Failed to save entry. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="add-flow-container" style={{ maxWidth: '960px', margin: '0 auto', width: '100%' }}>
      {/* Toast Notification */}
      {successToast && (
        <div className="toast-banner" style={{ marginBottom: '20px' }}>
          <CheckCircle2 size={20} />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '26px', fontWeight: '700', letterSpacing: '-0.6px' }}>
          Add Reference Entry
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          Save inspiration videos to your Title or Thumbnail library paired with strategy comments and competitor references
        </p>
      </div>

      {/* STEP 1: Original Video Link Input */}
      <section className="flow-step">
        <label className="input-label" htmlFor="original-url-input">
          Step 1 — Paste your YouTube video link
        </label>
        <form onSubmit={handleOriginalSubmit} className="input-group">
          <div className={`input-wrapper ${originalError ? 'error' : ''}`}>
            <input
              id="original-url-input"
              type="text"
              className="text-input"
              placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
              value={originalUrlInput}
              onChange={(e) => setOriginalUrlInput(e.target.value)}
              disabled={loadingOriginal}
            />
            <button
              type="submit"
              className="btn-icon-submit"
              disabled={loadingOriginal || !originalUrlInput.trim()}
              title="Fetch Video Metadata"
            >
              {loadingOriginal ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}
            </button>
          </div>
          {originalError && (
            <div className="error-text">
              <AlertCircle size={15} />
              <span>{originalError}</span>
            </div>
          )}
        </form>
      </section>

      {/* Step 1 Preview & Step 2 Category Selection + Notes */}
      {originalMeta && (
        <section className="flow-step" style={{ marginTop: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: '24px', alignItems: 'start' }}>
            {/* Original Video Card */}
            <div className="card">
              <img
                src={originalMeta.thumbnailUrl}
                alt={originalMeta.title}
                className="video-preview-image"
                onError={(e) => {
                  e.target.src = `https://img.youtube.com/vi/${originalMeta.videoId}/hqdefault.jpg`;
                }}
              />
              <div className="card-body">
                <span className="badge badge-title" style={{ marginBottom: '6px' }}>Your Original Video</span>
                <div className="card-title">{originalMeta.title}</div>
              </div>
            </div>

            {/* Category Choice & Comment/Notes Section */}
            <div className="category-selection-container" style={{ marginTop: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <span className="input-label">Step 2 — Categorize reference idea as:</span>
                <div className="chips-row" style={{ marginTop: '10px' }}>
                  <button
                    type="button"
                    className={`category-chip chip-title ${selectedCategory === 'title' ? 'selected' : ''}`}
                    onClick={() => setSelectedCategory('title')}
                  >
                    <Type size={20} />
                    <div style={{ textAlign: 'left' }}>
                      <div>Title Idea</div>
                      <div style={{ fontSize: '12px', fontWeight: '400', opacity: 0.8 }}>Saved under Title Bank</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={`category-chip chip-thumbnail ${selectedCategory === 'thumbnail' ? 'selected' : ''}`}
                    onClick={() => setSelectedCategory('thumbnail')}
                  >
                    <ImageIcon size={20} />
                    <div style={{ textAlign: 'left' }}>
                      <div>Thumbnail Idea</div>
                      <div style={{ fontSize: '12px', fontWeight: '400', opacity: 0.8 }}>Saved under Thumbnail Bank</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* R&D Comment / Notes Field */}
              {selectedCategory && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="input-label" htmlFor="notes-input" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MessageSquareText size={16} />
                    <span>Write R&D Strategy Notes / Comment:</span>
                  </label>
                  <textarea
                    id="notes-input"
                    className="text-input"
                    style={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-m)',
                      padding: '12px 14px',
                      minHeight: '84px',
                      resize: 'vertical',
                      fontFamily: 'inherit',
                      fontSize: '14px',
                      lineHeight: '1.45',
                    }}
                    placeholder="e.g. Write what inspired you, key title words, or thumbnail composition notes..."
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* STEP 3: Multiple Peer/Reference Video Inputs */}
      {originalMeta && selectedCategory && (
        <section className="flow-step" style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div>
              <label className="input-label" htmlFor="peer-url-input" style={{ marginBottom: '2px' }}>
                Step 3 — Paste peer / competitor reference video links (Add multiple links)
              </label>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Paste competitor video links one by one. You can add as many reference videos as you like.
              </p>
            </div>

            <span className={`badge ${selectedCategory === 'title' ? 'badge-title' : 'badge-thumbnail'}`}>
              {selectedCategory === 'title' ? 'Title Reference' : 'Thumbnail Reference'}
            </span>
          </div>

          {/* Add Peer Form */}
          <form onSubmit={handleAddPeerSubmit} className="input-group" style={{ marginTop: '12px' }}>
            <div className={`input-wrapper ${peerError ? 'error' : ''}`}>
              <input
                id="peer-url-input"
                type="text"
                className="text-input"
                placeholder="Paste competitor video link (e.g. https://www.youtube.com/watch?v=...)"
                value={peerUrlInput}
                onChange={(e) => setPeerUrlInput(e.target.value)}
                disabled={loadingPeer}
              />
              <button
                type="submit"
                className="btn-primary"
                style={{ width: 'auto', padding: '0 18px', height: '42px', flexShrink: 0 }}
                disabled={loadingPeer || !peerUrlInput.trim()}
              >
                {loadingPeer ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <>
                    <Plus size={18} />
                    <span>Add Peer Link</span>
                  </>
                )}
              </button>
            </div>
            {peerError && (
              <div className="error-text">
                <AlertCircle size={15} />
                <span>{peerError}</span>
              </div>
            )}
          </form>

          {/* Added Peer Videos Collection */}
          {peerVideosList.length > 0 && (
            <div style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: '17px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Layers size={18} />
                  <span>Added Peer Video References ({peerVideosList.length})</span>
                </h3>
              </div>

              {/* Grid of added peer videos */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
                {peerVideosList.map((peer, idx) => (
                  <div key={idx} className="card" style={{ position: 'relative' }}>
                    <button
                      type="button"
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        background: 'rgba(0, 0, 0, 0.7)',
                        color: 'white',
                        border: 'none',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        zIndex: 10,
                      }}
                      onClick={() => handleRemovePeer(idx)}
                      title="Remove peer video"
                    >
                      <Trash2 size={14} />
                    </button>

                    <img
                      src={peer.peer_thumbnail_url}
                      alt={peer.peer_title}
                      className="video-preview-image"
                      onError={(e) => {
                        e.target.src = `https://img.youtube.com/vi/${peer.peer_video_id}/hqdefault.jpg`;
                      }}
                    />
                    <div className="card-body">
                      <span className="comparison-label">Peer #{idx + 1}</span>
                      <div className="card-title" style={{ marginTop: '4px', fontSize: '14px' }}>
                        {peer.peer_title}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Final Save Button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ minWidth: '280px', padding: '16px 24px' }}
                  onClick={handleSaveEntry}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      <span>Saving Reference Entry...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      <span>Save Reference Entry ({peerVideosList.length} Peer Video{peerVideosList.length > 1 ? 's' : ''})</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
