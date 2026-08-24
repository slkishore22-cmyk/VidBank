# VidBank — Personal YouTube R&D Reference Library

VidBank is a personal reference library web application designed for YouTube channel R&D. It saves video inspiration ideas, sorted separately into **"Title"** ideas and **"Thumbnail"** ideas paired with competitor/peer reference videos.

## 🚀 Features

- **Strict Category Isolation**: Titles Bank and Thumbnails Bank are strictly separated in IndexedDB local storage (`WHERE category = 'title'` / `WHERE category = 'thumbnail'`).
- **Multiple Peer References**: Attach multiple competitor or inspiration video links to a single original video reference entry.
- **R&D Strategy Notes**: Record creative comments, title hooks, and thumbnail composition notes for each reference entry.
- **Instant Metadata Fetching**: Parses 11-char video IDs from `watch?v=`, `youtu.be/`, `shorts/`, and fetches titles and thumbnails via YouTube oEmbed with CORS fallback.
- **Apple Minimalist Design**: Clean light theme (`#FAFAFA` / `#FFFFFF`), crisp sans-serif typography, generous whitespace, and responsive desktop grid views.

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite
- **Styling**: Vanilla CSS (Apple Minimalist Design Tokens)
- **Icons**: Lucide React
- **Local Database**: IndexedDB (`VidBankDB`)

## 💻 Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build production bundle
npm run build
```
