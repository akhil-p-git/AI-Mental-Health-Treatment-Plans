/**
 * Text cleaning utilities for transcript processing
 */

/**
 * Normalizes whitespace in text
 * - Replaces multiple spaces with single space
 * - Normalizes line endings
 * - Trims leading/trailing whitespace
 */
export function normalizeWhitespace(text: string): string {
  return text
    .replace(/\r\n/g, '\n') // Normalize line endings
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ') // Multiple spaces/tabs to single space
    .replace(/\n{3,}/g, '\n\n') // Multiple newlines to max 2
    .split('\n')
    .map((line) => line.trim()) // Trim each line
    .join('\n')
    .trim();
}

/**
 * Removes or replaces special characters
 * Keeps: letters, numbers, basic punctuation, common symbols
 */
export function removeSpecialCharacters(text: string, options?: {
  keepEmoji?: boolean;
  keepMath?: boolean;
}): string {
  let cleaned = text;
  
  // Remove zero-width characters
  cleaned = cleaned.replace(/[\u200B-\u200D\uFEFF]/g, '');
  
  // Remove control characters except newlines and tabs
  cleaned = cleaned.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  
  // Optionally remove emoji
  if (!options?.keepEmoji) {
    cleaned = cleaned.replace(
      /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/gu,
      ''
    );
  }
  
  // Keep common punctuation and symbols
  // Allow: letters, numbers, spaces, newlines, common punctuation
  if (!options?.keepMath) {
    cleaned = cleaned.replace(/[^\w\s.,!?;:'"()\-–—\n@#$%&*+=\[\]{}|\\/<>~`]/g, '');
  }
  
  return cleaned;
}

/**
 * Detects the primary language of the text
 * Basic detection based on character sets and common words
 */
export function detectLanguage(text: string): string {
  // Check for non-Latin scripts first
  const cyrillicCount = (text.match(/[\u0400-\u04FF]/g) || []).length;
  const chineseCount = (text.match(/[\u4E00-\u9FFF]/g) || []).length;
  const japaneseCount = (text.match(/[\u3040-\u309F\u30A0-\u30FF]/g) || []).length;
  const arabicCount = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const koreanCount = (text.match(/[\uAC00-\uD7AF]/g) || []).length;
  
  const totalChars = text.length;
  
  if (cyrillicCount / totalChars > 0.3) return 'ru';
  if (chineseCount / totalChars > 0.3) return 'zh';
  if (japaneseCount / totalChars > 0.1) return 'ja';
  if (arabicCount / totalChars > 0.3) return 'ar';
  if (koreanCount / totalChars > 0.3) return 'ko';
  
  // For Latin-based languages, check common words
  const lowerText = text.toLowerCase();
  
  // Spanish
  const spanishWords = ['que', 'de', 'el', 'la', 'en', 'es', 'un', 'por', 'con', 'para'];
  const spanishScore = spanishWords.filter((w) => 
    new RegExp(`\\b${w}\\b`).test(lowerText)
  ).length;
  
  // French
  const frenchWords = ['le', 'la', 'les', 'de', 'est', 'un', 'une', 'et', 'que', 'pour'];
  const frenchScore = frenchWords.filter((w) => 
    new RegExp(`\\b${w}\\b`).test(lowerText)
  ).length;
  
  // German
  const germanWords = ['der', 'die', 'das', 'und', 'ist', 'ein', 'eine', 'nicht', 'mit', 'auf'];
  const germanScore = germanWords.filter((w) => 
    new RegExp(`\\b${w}\\b`).test(lowerText)
  ).length;
  
  // Portuguese
  const portugueseWords = ['que', 'de', 'em', 'um', 'para', 'com', 'não', 'uma', 'por', 'mais'];
  const portugueseScore = portugueseWords.filter((w) => 
    new RegExp(`\\b${w}\\b`).test(lowerText)
  ).length;
  
  // English (common words that are less likely in other languages)
  const englishWords = ['the', 'and', 'is', 'are', 'was', 'were', 'been', 'have', 'has', 'will'];
  const englishScore = englishWords.filter((w) => 
    new RegExp(`\\b${w}\\b`).test(lowerText)
  ).length;
  
  const scores = [
    { lang: 'en', score: englishScore },
    { lang: 'es', score: spanishScore },
    { lang: 'fr', score: frenchScore },
    { lang: 'de', score: germanScore },
    { lang: 'pt', score: portugueseScore },
  ];
  
  const maxScore = Math.max(...scores.map((s) => s.score));
  const detected = scores.find((s) => s.score === maxScore);
  
  return detected?.lang || 'en';
}

/**
 * Formats a transcript for consistency
 * - Normalizes speaker labels
 * - Ensures consistent paragraph spacing
 * - Cleans up timestamps
 */
export function formatTranscript(text: string): string {
  let formatted = text;
  
  // Normalize whitespace first
  formatted = normalizeWhitespace(formatted);
  
  // Standardize speaker labels
  formatted = formatted
    .replace(/^(therapist|t)\s*[:\-]\s*/gim, 'Therapist: ')
    .replace(/^(client|c|patient|p)\s*[:\-]\s*/gim, 'Client: ')
    .replace(/^(dr\.?\s+\w+)\s*[:\-]\s*/gim, 'Therapist: ')
    .replace(/^(counselor|clinician)\s*[:\-]\s*/gim, 'Therapist: ');
  
  // Clean up timestamp formats like [00:00:00] or (00:00)
  formatted = formatted.replace(/\[?\(?\d{1,2}:\d{2}(?::\d{2})?\)?\]?\s*/g, '');
  
  // Ensure speaker lines have consistent formatting
  formatted = formatted.replace(/^(Therapist|Client):\s+/gm, '$1: ');
  
  // Add paragraph breaks between speaker turns if not present
  formatted = formatted.replace(/\n(Therapist|Client):/g, '\n\n$1:');
  
  // Clean up resulting multiple newlines
  formatted = formatted.replace(/\n{3,}/g, '\n\n');
  
  return formatted.trim();
}

/**
 * Counts words in text
 */
export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}

/**
 * Truncates text to approximately N words
 */
export function truncateToWords(text: string, maxWords: number): string {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  return words.slice(0, maxWords).join(' ') + '...';
}

/**
 * Extracts sentences from text
 */
export function extractSentences(text: string): string[] {
  // Split on sentence-ending punctuation followed by space or newline
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z])/);
  return sentences.map((s) => s.trim()).filter((s) => s.length > 0);
}

/**
 * Cleans and prepares text for embedding
 */
export function prepareForEmbedding(text: string): string {
  let cleaned = text;
  
  // Remove excessive whitespace
  cleaned = normalizeWhitespace(cleaned);
  
  // Remove special characters but keep essential punctuation
  cleaned = removeSpecialCharacters(cleaned);
  
  // Collapse multiple spaces
  cleaned = cleaned.replace(/\s+/g, ' ');
  
  return cleaned.trim();
}

