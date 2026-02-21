// Service worker for QuickCopy extension

// Create context menu when extension is installed or updated
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'saveWordPhrase',
    title: 'Save word/phrase',
    contexts: ['selection']
  });
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'saveWordPhrase') {
    const selectedText = info.selectionText;
    
    if (selectedText) {
      saveVocabulary(selectedText);
    }
  }
});

// Handle extension icon click - open words page in new tab
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({
    url: chrome.runtime.getURL('words.html')
  });
});

// Save vocabulary to storage
async function saveVocabulary(text) {
  // Normalize text: trim and replace multiple spaces/newlines with single space
  const normalized = text.trim().replace(/\s+/g, ' ');
  
  // Validate: don't save empty text
  if (!normalized) {
    return;
  }
  
  try {
    // Get current word list
    const result = await chrome.storage.local.get(['words']);
    const words = result.words || [];
    
    // Normalize old data format (strings) to new format (objects)
    const normalizedWords = words.map(w => {
      if (typeof w === 'string') {
        return { text: w, pronunciation: null, pos: null, vietnamese: null, timestamp: new Date().toISOString() };
      }
      return w;
    });
    
    // Check for duplicates (case-insensitive)
    const lowerCaseWords = normalizedWords.map(w => w.text.toLowerCase());
    const isDuplicate = lowerCaseWords.includes(normalized.toLowerCase());
    
    if (!isDuplicate) {
      // Add new word/phrase as object at the beginning (newest first)
      const newWord = {
        text: normalized,
        pronunciation: null,  // Will be fetched lazily by extension UI
        pos: null,            // Part of speech
        vietnamese: null,     // Vietnamese translation
        timestamp: new Date().toISOString()
      };
      
      normalizedWords.unshift(newWord);
      
      // Save back to storage
      await chrome.storage.local.set({ words: normalizedWords });
      
      console.log(`Saved: "${normalized}"`);
    } else {
      console.log(`Already exists: "${normalized}"`);
    }
  } catch (error) {
    console.error('Error saving vocabulary:', error);
  }
}
