# QuickCopy - Vocabulary Saver

A Chrome extension to save English words and phrases while browsing the web. Perfect for language learners who want to build their vocabulary list.

## ✨ Features

- **Save words and phrases**: Right-click any selected text and save it to your vocabulary list
- **No duplicates**: Automatically prevents saving the same word/phrase twice (case-insensitive)
- **Google Sheets Integration**: Automatically add words to your Google Sheet with one click (via Apps Script webhook)
- **Copy functionality**: Copy individual words or your entire vocabulary list (optimized for spreadsheets)
- **Easy management**: Delete individual entries or clear your entire list
- **Clean UI**: Modern, responsive interface for managing your saved vocabulary
- **Auto-sync**: Changes are instantly reflected across all open tabs

## 🚀 Installation

### Method 1: Load as unpacked extension (Development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `QuickCopy` folder
5. The extension icon should appear in your toolbar

### Method 2: Icons Setup (Optional)

The extension needs three icon files in the `icons/` folder:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

See `icons/README.txt` for detailed instructions on creating or downloading icons.

**Note**: The extension will work without icons, but Chrome will show default icons and console warnings.

## 📖 How to Use

### Saving Words/Phrases

1. On any webpage, select a word or phrase you want to save
2. Right-click on the selected text
3. Choose **"Save word/phrase"** from the context menu
4. The word/phrase is now saved to your vocabulary list

### Viewing Your Vocabulary

1. Click the **QuickCopy extension icon** in your browser toolbar
2. A new tab will open showing all your saved words and phrases
3. Words are displayed with the newest at the top

### Managing Your Vocabulary

**Copy All**: Copies all saved words to clipboard (each word on a new line)

**Add to Sheet**: Automatically adds all words to your Google Sheet (requires setup - see below)

**Delete All**: Removes all saved words (requires confirmation)

**Copy individual**: Click the 📋 button next to any word to copy it

**Delete individual**: Click the ✕ button next to any word to remove it

### 📊 Google Sheets Integration (Optional)

QuickCopy can automatically add your vocabulary to Google Sheets with one click!

**Quick Setup:**
1. Click the **⚙️ Settings** button in the extension
2. Click **"How to set this up?"** for detailed instructions
3. Follow the step-by-step guide to create a Google Apps Script webhook
4. Paste the webhook URL in Settings
5. Click **📊 Add to Sheet** to automatically send words to your Google Sheet!

**📖 Full Documentation**: See [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md) for complete setup guide with screenshots and troubleshooting.

**What you get:**
- ✅ One-click sync to Google Sheets
- ✅ Automatic duplicate checking (case-insensitive)
- ✅ Test connection without adding data to sheet
- ✅ Works offline (extension) + cloud backup (Sheets)
- ✅ Free, no API keys needed
- ✅ Your data stays in YOUR Google account

## 🎯 Use Cases

- **Language Learning**: Save new vocabulary encountered while reading articles, watching videos, or browsing
- **Research**: Collect terminology for academic or professional work
- **Writing**: Build a list of interesting words to use in your writing
- **Translation**: Keep track of words you need to look up later

## 🛠️ Technical Details

### File Structure

```
QuickCopy/
├── manifest.json              # Extension configuration (Manifest V3)
├── background.js              # Service worker (context menu, storage logic)
├── words.html                 # Main UI page
├── words.js                   # UI logic and interactions
├── words.css                  # Styling
├── GoogleAppsScript.gs        # Google Sheets integration script template
├── GOOGLE_SHEETS_SETUP.md     # Google Sheets setup guide
├── icons/                     # Icon files (16, 48, 128 px)
│   └── README.txt             # Icon creation guide
└── README.md                  # This file
```

### Permissions

- **contextMenus**: To add "Save word/phrase" to right-click menu
- **storage**: To save and retrieve your vocabulary list locally

### Storage

- Uses `chrome.storage.local` (10 MB quota)
- Data is stored locally on your device (not synced to cloud)
- Supports thousands of words/phrases without performance issues

## 🔧 Development

### Technologies Used

- **Chrome Extension Manifest V3**
- Vanilla JavaScript (no frameworks)
- Chrome APIs: `contextMenus`, `storage`, `tabs`, `action`
- Modern CSS with gradient design

### How It Works

1. **Context Menu**: Created on extension installation, triggers when text is selected
2. **Text Processing**: Selected text is normalized (trim, remove extra whitespace)
3. **Duplicate Check**: Case-insensitive comparison with existing entries
4. **Storage**: Words stored as an array in `chrome.storage.local`
5. **UI**: Dynamically renders list with copy/delete actions for each item

## 🐛 Troubleshooting

**Extension icon not showing**
- Make sure icon files exist in the `icons/` folder with correct names and sizes
- Reload the extension in `chrome://extensions/`

**Context menu not appearing**
- Ensure you have selected text before right-clicking
- Check that the extension is enabled in `chrome://extensions/`

**Words not saving**
- Open browser console (F12) and check for error messages
- Verify storage permissions in `manifest.json`

**List not updating in real-time**
- Refresh the vocabulary page
- The extension listens to storage changes but may need a refresh in rare cases

## 📝 Future Enhancements (Ideas)

- Export vocabulary to file (CSV, TXT, JSON)
- Import from existing word lists
- Search/filter functionality for large lists
- Categories or tags for organizing words
- Definitions lookup integration
- Spaced repetition/flashcard mode
- Pronunciation audio
- Translation support

## 📄 License

This project is open source and available for personal and educational use.

## 🤝 Contributing

Feel free to fork this project and submit improvements!

---

**Happy learning! 📚✨**
