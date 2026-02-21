// UI Logic for QuickCopy extension

let currentWords = [];
let webhookUrl = '';

// DOM elements
const wordListEl = document.getElementById('wordList');
const emptyStateEl = document.getElementById('emptyState');
const copyAllBtn = document.getElementById('copyAllBtn');
const addToSheetBtn = document.getElementById('addToSheetBtn');
const deleteAllBtn = document.getElementById('deleteAllBtn');
const toastEl = document.getElementById('toast');

// Settings elements
const toggleSettingsBtn = document.getElementById('toggleSettingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const webhookUrlInput = document.getElementById('webhookUrl');
const saveWebhookBtn = document.getElementById('saveWebhookBtn');
const testWebhookBtn = document.getElementById('testWebhookBtn');
const webhookStatus = document.getElementById('webhookStatus');
const showInstructionsLink = document.getElementById('showInstructionsLink');
const instructionsModal = document.getElementById('instructionsModal');
const modalClose = document.querySelector('.modal-close');
const copyScriptBtn = document.getElementById('copyScriptBtn');

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
  loadWords();
  loadWebhookUrl();
  setupEventListeners();
});

// Setup button event listeners
function setupEventListeners() {
  copyAllBtn.addEventListener('click', handleCopyAll);
  addToSheetBtn.addEventListener('click', handleAddToSheet);
  deleteAllBtn.addEventListener('click', handleDeleteAll);
  
  // Settings listeners
  toggleSettingsBtn.addEventListener('click', toggleSettings);
  saveWebhookBtn.addEventListener('click', saveWebhook);
  testWebhookBtn.addEventListener('click', testWebhook);
  showInstructionsLink.addEventListener('click', (e) => {
    e.preventDefault();
    instructionsModal.style.display = 'flex';
  });
  modalClose.addEventListener('click', () => {
    instructionsModal.style.display = 'none';
  });
  copyScriptBtn.addEventListener('click', copyAppsScript);
  
  // Close modal when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === instructionsModal) {
      instructionsModal.style.display = 'none';
    }
  });
}

// Load words from storage and render
async function loadWords() {
  try {
    const result = await chrome.storage.local.get(['words']);
    let words = result.words || [];
    
    // Normalize old data format (strings) to new format (objects)
    const needsNormalization = words.some(w => typeof w === 'string');
    if (needsNormalization) {
      words = words.map(w => {
        if (typeof w === 'string') {
          return { 
            text: w, 
            pronunciation: null, 
            pos: null, 
            vietnamese: null,
            timestamp: new Date().toISOString()
          };
        }
        return w;
      });
      // Save normalized data
      await chrome.storage.local.set({ words });
    }
    
    currentWords = words;
    renderWords();
    
    // Fetch definitions for words that don't have them yet (lazy load)
    await fetchMissingDefinitions();
    
  } catch (error) {
    console.error('Error loading words:', error);
    showToast('Error loading vocabulary', 'error');
  }
}

// Fetch definitions for words that are missing them
async function fetchMissingDefinitions() {
  const wordsNeedingInfo = currentWords.filter(w => !w.vietnamese);
  
  if (wordsNeedingInfo.length === 0) {
    return; // All words already have definitions
  }
  
  // Show loading indicator
  const loadingToast = showPersistentToast(`Fetching definitions... 0/${wordsNeedingInfo.length}`, 'info');
  
  try {
    // Fetch definitions in batches
    const updatedWords = await fetchBatchWordInfo(wordsNeedingInfo, (current, total) => {
      updatePersistentToast(loadingToast, `Fetching definitions... ${current}/${total}`, 'info');
    });
    
    // Update currentWords with new info
    updatedWords.forEach(updated => {
      const index = currentWords.findIndex(w => w.text === updated.text);
      if (index !== -1) {
        currentWords[index] = updated;
      }
    });
    
    // Save updated words to storage
    await chrome.storage.local.set({ words: currentWords });
    
    // Re-render to show new definitions
    renderWords();
    
    hidePersistentToast(loadingToast);
    showToast(`Loaded definitions for ${wordsNeedingInfo.length} ${wordsNeedingInfo.length === 1 ? 'word' : 'words'}`, 'success');
    
  } catch (error) {
    console.error('Error fetching definitions:', error);
    hidePersistentToast(loadingToast);
    showToast('Some definitions could not be loaded', 'error');
  }
}

// Render word list in UI
function renderWords() {
  // Clear current list
  wordListEl.innerHTML = '';
  
  if (currentWords.length === 0) {
    // Show empty state
    emptyStateEl.style.display = 'block';
    wordListEl.style.display = 'none';
    copyAllBtn.disabled = true;
    addToSheetBtn.disabled = true;
    deleteAllBtn.disabled = true;
  } else {
    // Hide empty state and show list
    emptyStateEl.style.display = 'none';
    wordListEl.style.display = 'block';
    copyAllBtn.disabled = false;
    addToSheetBtn.disabled = false;
    deleteAllBtn.disabled = false;
    
    // Create word items
    currentWords.forEach((word, index) => {
      const wordItem = createWordItem(word, index);
      wordListEl.appendChild(wordItem);
    });
  }
}

// Create a word item element
function createWordItem(wordObj, index) {
  const item = document.createElement('div');
  item.className = 'word-item';
  
  const contentDiv = document.createElement('div');
  contentDiv.className = 'word-content';
  
  const textSpan = document.createElement('div');
  textSpan.className = 'word-text';
  textSpan.textContent = wordObj.text;
  textSpan.title = wordObj.text; // Tooltip for long phrases
  
  // Add pronunciation and part of speech if available
  if (wordObj.pronunciation || wordObj.pos) {
    const metaSpan = document.createElement('div');
    metaSpan.className = 'word-meta';
    
    if (wordObj.pronunciation) {
      metaSpan.textContent += wordObj.pronunciation;
    }
    if (wordObj.pos) {
      metaSpan.textContent += (wordObj.pronunciation ? ' • ' : '') + wordObj.pos;
    }
    
    contentDiv.appendChild(textSpan);
    contentDiv.appendChild(metaSpan);
  } else {
    contentDiv.appendChild(textSpan);
  }
  
  // Add Vietnamese translation if available
  if (wordObj.vietnamese) {
    const translationSpan = document.createElement('div');
    translationSpan.className = 'word-translation';
    translationSpan.textContent = '🇻🇳 ' + wordObj.vietnamese;
    contentDiv.appendChild(translationSpan);
  }
  
  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'word-actions';
  
  const copyBtn = document.createElement('button');
  copyBtn.className = 'btn btn-small btn-copy';
  copyBtn.textContent = '📋 Copy';
  copyBtn.addEventListener('click', () => handleCopyWord(wordObj.text));
  
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn btn-small btn-delete';
  deleteBtn.textContent = '✕';
  deleteBtn.title = 'Delete';
  deleteBtn.addEventListener('click', () => handleDeleteWord(index));
  
  actionsDiv.appendChild(copyBtn);
  actionsDiv.appendChild(deleteBtn);
  
  item.appendChild(contentDiv);
  item.appendChild(actionsDiv);
  
  return item;
}

// Handle copy all words
async function handleCopyAll() {
  if (currentWords.length === 0) return;
  
  try {
    // Join word texts with newline (each word on a separate line)
    const text = currentWords.map(w => w.text).join('\n');
    await navigator.clipboard.writeText(text);
    showToast(`Copied ${currentWords.length} ${currentWords.length === 1 ? 'word' : 'words'} to clipboard`, 'success');
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    showToast('Failed to copy to clipboard', 'error');
  }
}

// Handle delete all words
async function handleDeleteAll() {
  if (currentWords.length === 0) return;
  
  const confirmed = confirm(`Are you sure you want to delete all ${currentWords.length} saved ${currentWords.length === 1 ? 'word' : 'words'}?\n\nThis action cannot be undone.`);
  
  if (confirmed) {
    try {
      await chrome.storage.local.set({ words: [] });
      currentWords = [];
      renderWords();
      showToast('All vocabulary deleted', 'success');
    } catch (error) {
      console.error('Error deleting words:', error);
      showToast('Failed to delete vocabulary', 'error');
    }
  }
}

// Handle copy single word
async function handleCopyWord(word) {
  try {
    await navigator.clipboard.writeText(word);
    showToast('Copied to clipboard', 'success');
  } catch (error) {
    console.error('Error copying to clipboard:', error);
    showToast('Failed to copy', 'error');
  }
}

// Handle delete single word
async function handleDeleteWord(index) {
  try {
    const deletedWord = currentWords[index];
    
    // Remove word from array
    currentWords.splice(index, 1);
    
    // Save updated list
    await chrome.storage.local.set({ words: currentWords });
    
    // Re-render
    renderWords();
    
    showToast('Deleted successfully', 'success');
  } catch (error) {
    console.error('Error deleting word:', error);
    showToast('Failed to delete', 'error');
  }
}

// Show toast notification
function showToast(message, type = 'info') {
  toastEl.textContent = message;
  toastEl.className = `toast toast-${type} show`;
  
  // Hide after 3 seconds
  setTimeout(() => {
    toastEl.className = 'toast';
  }, 3000);
}

// Show persistent toast (for loading indicators)
function showPersistentToast(message, type = 'info') {
  toastEl.textContent = message;
  toastEl.className = `toast toast-${type} show persistent`;
  return toastEl;
}

// Update persistent toast message
function updatePersistentToast(toastElement, message, type = 'info') {
  toastElement.textContent = message;
  toastElement.className = `toast toast-${type} show persistent`;
}

// Hide persistent toast
function hidePersistentToast(toastElement) {
  toastElement.className = 'toast';
}

// ===== Google Sheets Integration Functions =====

// Load webhook URL from storage
async function loadWebhookUrl() {
  try {
    const result = await chrome.storage.local.get(['webhookUrl']);
    webhookUrl = result.webhookUrl || '';
    if (webhookUrlInput) {
      webhookUrlInput.value = webhookUrl;
    }
    updateWebhookStatus();
  } catch (error) {
    console.error('Error loading webhook URL:', error);
  }
}

// Save webhook URL to storage
async function saveWebhook() {
  try {
    const url = webhookUrlInput.value.trim();
    
    // Basic URL validation
    if (url && !url.startsWith('https://script.google.com')) {
      showWebhookStatus('Please enter a valid Google Apps Script URL', 'error');
      return;
    }
    
    await chrome.storage.local.set({ webhookUrl: url });
    webhookUrl = url;
    showWebhookStatus('Webhook URL saved successfully!', 'success');
    showToast('Settings saved', 'success');
    updateWebhookStatus();
  } catch (error) {
    console.error('Error saving webhook URL:', error);
    showWebhookStatus('Failed to save webhook URL', 'error');
  }
}

// Test webhook connection
async function testWebhook() {
  if (!webhookUrl) {
    showWebhookStatus('Please enter and save a webhook URL first', 'error');
    return;
  }
  
  testWebhookBtn.disabled = true;
  testWebhookBtn.textContent = '⏳ Testing...';
  
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        words: ['test'],
        test: true
      })
    });
    
    // Note: no-cors mode doesn't allow reading response
    showWebhookStatus('Test request sent! Check your Google Sheet.', 'success');
    showToast('Test request sent to Sheet', 'success');
  } catch (error) {
    console.error('Error testing webhook:', error);
    showWebhookStatus('Failed to connect: ' + error.message, 'error');
  } finally {
    testWebhookBtn.disabled = false;
    testWebhookBtn.textContent = '🧪 Test Connection';
  }
}

// Handle add to sheet
async function handleAddToSheet() {
  if (!webhookUrl) {
    showToast('Please configure Google Sheets webhook in Settings first', 'error');
    toggleSettings(); // Open settings
    return;
  }
  
  if (currentWords.length === 0) {
    showToast('No words to add', 'error');
    return;
  }
  
  addToSheetBtn.disabled = true;
  addToSheetBtn.textContent = '⏳ Adding...';
  
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        words: currentWords
      })
    });
    
    // Note: no-cors mode doesn't allow reading response
    showToast(`Sent ${currentWords.length} ${currentWords.length === 1 ? 'word' : 'words'} to Google Sheet! (duplicates auto-skipped)`, 'success');
  } catch (error) {
    console.error('Error adding to sheet:', error);
    showToast('Failed to add to Sheet: ' + error.message, 'error');
  } finally {
    addToSheetBtn.disabled = false;
    addToSheetBtn.textContent = '📊 Add to Sheet';
  }
}

// Toggle settings panel
function toggleSettings() {
  const isVisible = settingsPanel.style.display !== 'none';
  settingsPanel.style.display = isVisible ? 'none' : 'block';
  toggleSettingsBtn.textContent = isVisible ? '⚙️ Settings' : '⚙️ Close Settings';
}

// Show webhook status message
function showWebhookStatus(message, type) {
  webhookStatus.textContent = message;
  webhookStatus.className = `webhook-status webhook-status-${type}`;
  
  setTimeout(() => {
    webhookStatus.textContent = '';
    webhookStatus.className = 'webhook-status';
  }, 5000);
}

// Update webhook status indicator
function updateWebhookStatus() {
  if (webhookUrl) {
    addToSheetBtn.title = 'Add all words to your Google Sheet';
  } else {
    addToSheetBtn.title = 'Configure webhook URL in Settings first';
  }
}

// Copy Apps Script to clipboard
async function copyAppsScript() {
  const scriptCode = document.getElementById('scriptCode').textContent;
  try {
    await navigator.clipboard.writeText(scriptCode);
    copyScriptBtn.textContent = '✅ Copied!';
    setTimeout(() => {
      copyScriptBtn.textContent = '📋 Copy Script';
    }, 2000);
  } catch (error) {
    console.error('Error copying script:', error);
    showToast('Failed to copy script', 'error');
  }
}

// Listen for storage changes (from other tabs/windows)
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.words) {
    currentWords = changes.words.newValue || [];
    renderWords();
  }
});
