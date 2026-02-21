// API Service for Dictionary and Translation

/**
 * Fetch word definition, pronunciation, and part of speech from Free Dictionary API
 * @param {string} word - The word to look up
 * @returns {Promise<{pronunciation: string|null, pos: string|null, definition: string|null}>}
 */
async function fetchDictionaryInfo(word) {
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    
    if (!response.ok) {
      return { pronunciation: null, pos: null, definition: null };
    }
    
    const data = await response.json();
    
    if (!data || data.length === 0) {
      return { pronunciation: null, pos: null, definition: null };
    }
    
    const entry = data[0];
    
    // Extract pronunciation
    let pronunciation = null;
    if (entry.phonetic) {
      pronunciation = entry.phonetic;
    } else if (entry.phonetics && entry.phonetics.length > 0) {
      // Try to find pronunciation with text
      const phoneticWithText = entry.phonetics.find(p => p.text);
      if (phoneticWithText) {
        pronunciation = phoneticWithText.text;
      }
    }
    
    // Extract part of speech and definition
    let pos = null;
    let definition = null;
    
    if (entry.meanings && entry.meanings.length > 0) {
      const meaning = entry.meanings[0];
      pos = meaning.partOfSpeech || null;
      
      if (meaning.definitions && meaning.definitions.length > 0) {
        definition = meaning.definitions[0].definition || null;
      }
    }
    
    return { pronunciation, pos, definition };
    
  } catch (error) {
    console.error('Error fetching dictionary info:', error);
    return { pronunciation: null, pos: null, definition: null };
  }
}

/**
 * Translate text to Vietnamese using MyMemory Translation API
 * @param {string} text - The text to translate
 * @returns {Promise<string|null>} - Vietnamese translation or null
 */
async function translateToVietnamese(text) {
  try {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|vi`
    );
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    
    if (data && data.responseData && data.responseData.translatedText) {
      return data.responseData.translatedText;
    }
    
    return null;
    
  } catch (error) {
    console.error('Error translating to Vietnamese:', error);
    return null;
  }
}

/**
 * Fetch complete word information (pronunciation, POS, Vietnamese translation)
 * @param {string} word - The word/phrase to look up
 * @returns {Promise<{pronunciation: string|null, pos: string|null, vietnamese: string|null}>}
 */
async function fetchCompleteWordInfo(word) {
  // For phrases (multiple words), skip dictionary lookup and just translate
  const isPhrase = word.trim().split(/\s+/).length > 1;
  
  if (isPhrase) {
    const vietnamese = await translateToVietnamese(word);
    return {
      pronunciation: null,
      pos: 'phrase',
      vietnamese
    };
  }
  
  // For single words, fetch both dictionary info and translation
  const [dictInfo, vietnamese] = await Promise.all([
    fetchDictionaryInfo(word),
    translateToVietnamese(word)
  ]);
  
  return {
    pronunciation: dictInfo.pronunciation,
    pos: dictInfo.pos,
    vietnamese
  };
}

/**
 * Batch fetch word information for multiple words
 * Includes delay to respect API rate limits
 * @param {Array<{text: string}>} words - Array of word objects
 * @param {Function} onProgress - Callback for progress updates
 * @returns {Promise<Array>} - Array of word objects with definitions
 */
async function fetchBatchWordInfo(words, onProgress = null) {
  const results = [];
  const delays = [500, 500, 500]; // 500ms delay between requests
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    
    // Skip if already has definition
    if (word.vietnamese && word.vietnamese !== null) {
      results.push(word);
      if (onProgress) onProgress(i + 1, words.length);
      continue;
    }
    
    try {
      const info = await fetchCompleteWordInfo(word.text);
      
      results.push({
        ...word,
        pronunciation: info.pronunciation,
        pos: info.pos,
        vietnamese: info.vietnamese
      });
      
      if (onProgress) onProgress(i + 1, words.length);
      
      // Rate limiting: wait before next request
      if (i < words.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delays[Math.min(i, delays.length - 1)]));
      }
      
    } catch (error) {
      console.error(`Error fetching info for "${word.text}":`, error);
      results.push(word); // Keep original without changes
      if (onProgress) onProgress(i + 1, words.length);
    }
  }
  
  return results;
}
