/**
 * QuickCopy - Google Apps Script Integration
 * 
 * This script receives vocabulary words from the QuickCopy Chrome Extension
 * and automatically appends them to your Google Sheet.
 * 
 * HOW TO USE:
 * 1. Open your Google Sheet
 * 2. Go to Extensions → Apps Script
 * 3. Delete any existing code
 * 4. Paste this entire script
 * 5. Click the disk icon to save
 * 6. Click Deploy → New deployment
 * 7. Click gear icon ⚙️ → Select "Web app"
 * 8. Set "Execute as" to "Me"
 * 9. Set "Who has access" to "Anyone"
 * 10. Click Deploy
 * 11. Copy the Web app URL
 * 12. Paste it in QuickCopy extension Settings
 */

/**
 * Handles POST requests from the Chrome extension
 */
function doPost(e) {
  try {
    // Parse incoming data
    var data = JSON.parse(e.postData.contents);
    var words = data.words || [];
    var isTest = data.test || false;
    
    // Get the active sheet
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // If this is a test request, just return success without adding anything
    if (isTest) {
      return createSuccessResponse({
        status: 'success',
        message: 'Test connection successful! Ready to add words.',
        added: 0
      });
    }
    
    // Get existing words to check for duplicates (case-insensitive)
    var existingData = sheet.getDataRange().getValues();
    var existingWords = {};
    for (var i = 0; i < existingData.length; i++) {
      if (existingData[i][0]) {
        var word = existingData[i][0].toString().toLowerCase().trim();
        existingWords[word] = true;
      }
    }
    
    // Add each word to a new row (skip duplicates)
    var addedCount = 0;
    var skippedCount = 0;
    
    words.forEach(function(wordObj) {
      // Handle both old format (string) and new format (object)
      var wordText = '';
      var pronunciation = '';
      var partOfSpeech = '';
      var vietnamese = '';
      
      if (typeof wordObj === 'string') {
        wordText = wordObj;
      } else if (wordObj && wordObj.text) {
        wordText = wordObj.text;
        pronunciation = wordObj.pronunciation || '';
        partOfSpeech = wordObj.pos || '';
        vietnamese = wordObj.vietnamese || '';
      }
      
      if (wordText && wordText.trim() !== '') {
        var wordLower = wordText.toLowerCase().trim();
        
        // Check if word already exists (case-insensitive)
        if (!existingWords[wordLower]) {
          // Append row with multiple columns: Word, Pronunciation, Part of Speech, Vietnamese
          sheet.appendRow([wordText, pronunciation, partOfSpeech, vietnamese]);
          existingWords[wordLower] = true; // Mark as added to prevent duplicates in same batch
          addedCount++;
        } else {
          skippedCount++;
        }
      }
    });
    
    // Return success response
    var message = addedCount + ' words added';
    if (skippedCount > 0) {
      message += ', ' + skippedCount + ' duplicates skipped';
    }
    
    return createSuccessResponse({
      status: 'success',
      added: addedCount,
      skipped: skippedCount,
      message: message
    });
    
  } catch (error) {
    // Return error response
    return createErrorResponse({
      status: 'error',
      message: error.toString()
    });
  }
}

/**
 * Handles GET requests (for testing in browser)
 */
function doGet(e) {
  return ContentService.createTextOutput(
    'QuickCopy Google Apps Script is running!\n\n' +
    'This endpoint accepts POST requests with JSON data containing vocabulary words.\n' +
    'Configure this URL in your QuickCopy Chrome Extension settings.'
  ).setMimeType(ContentService.MimeType.TEXT);
}

/**
 * Creates a success JSON response
 */
function createSuccessResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Creates an error JSON response
 */
function createErrorResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * OPTIONAL: Custom function to format sheet
 * Run this once to set up nice headers for your vocabulary sheet
 */
function setupVocabularySheet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Set headers
  sheet.getRange('A1').setValue('Word/Phrase');
  sheet.getRange('B1').setValue('Pronunciation');
  sheet.getRange('C1').setValue('Part of Speech');
  sheet.getRange('D1').setValue('Vietnamese');
  
  // Format headers
  var headerRange = sheet.getRange('A1:D1');
  headerRange.setBackground('#667eea');
  headerRange.setFontColor('#ffffff');
  headerRange.setFontWeight('bold');
  headerRange.setHorizontalAlignment('center');
  
  // Set column widths
  sheet.setColumnWidth(1, 250);  // Word column
  sheet.setColumnWidth(2, 150);  // Pronunciation column
  sheet.setColumnWidth(3, 120);  // Part of Speech column
  sheet.setColumnWidth(4, 350);  // Vietnamese column
  
  // Freeze header row
  sheet.setFrozenRows(1);
  
  Logger.log('Vocabulary sheet setup complete!');
}

/**
 * OPTIONAL: Function to remove duplicate words
 * Run this to clean up your vocabulary list
 */
function removeDuplicates() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = sheet.getDataRange().getValues();
  
  var seen = {};
  var uniqueRows = [];
  
  // Keep header row
  uniqueRows.push(data[0]);
  
  // Filter duplicates (case-insensitive)
  for (var i = 1; i < data.length; i++) {
    var word = data[i][0].toString().toLowerCase().trim();
    if (word && !seen[word]) {
      seen[word] = true;
      uniqueRows.push(data[i]);
    }
  }
  
  // Clear sheet and write unique rows
  sheet.clear();
  sheet.getRange(1, 1, uniqueRows.length, 1).setValues(uniqueRows.map(function(row) { return [row[0]]; }));
  
  var removed = data.length - uniqueRows.length;
  Logger.log('Removed ' + removed + ' duplicate entries');
}

/**
 * OPTIONAL: Function to sort vocabulary alphabetically
 */
function sortVocabulary() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var lastRow = sheet.getLastRow();
  
  if (lastRow > 1) {
    var range = sheet.getRange(2, 1, lastRow - 1, 1); // Exclude header
    range.sort({column: 1, ascending: true}); // Sort by word column
    Logger.log('Vocabulary sorted alphabetically');
  }
}
