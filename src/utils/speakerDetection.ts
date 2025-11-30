/**
 * Speaker detection utility for therapy transcripts
 * Identifies Therapist and Client speakers from various patterns
 */

export type Speaker = 'Therapist' | 'Client' | 'Unknown';

export interface SpeakerSegment {
  speaker: Speaker;
  text: string;
  lineStart: number;
  lineEnd: number;
}

/**
 * Patterns to identify therapist
 */
const THERAPIST_PATTERNS = [
  /^therapist\s*[:]/i,
  /^t\s*[:]/i,
  /^dr\.?\s+\w+\s*[:]/i,
  /^counselor\s*[:]/i,
  /^clinician\s*[:]/i,
  /^provider\s*[:]/i,
  /^psych(ologist|iatrist)?\s*[:]/i,
];

/**
 * Patterns to identify client
 */
const CLIENT_PATTERNS = [
  /^client\s*[:]/i,
  /^c\s*[:]/i,
  /^patient\s*[:]/i,
  /^p\s*[:]/i,
];

/**
 * Detects speaker from a line of text
 */
export function detectSpeakerFromLine(line: string): Speaker | null {
  const trimmedLine = line.trim();
  
  for (const pattern of THERAPIST_PATTERNS) {
    if (pattern.test(trimmedLine)) {
      return 'Therapist';
    }
  }
  
  for (const pattern of CLIENT_PATTERNS) {
    if (pattern.test(trimmedLine)) {
      return 'Client';
    }
  }
  
  return null;
}

/**
 * Removes speaker label from the beginning of a line
 */
export function removeSpeakerLabel(line: string): string {
  // Match and remove speaker patterns
  const patterns = [
    /^(therapist|client|patient|counselor|clinician|provider)\s*[:]\s*/i,
    /^(t|c|p)\s*[:]\s*/i,
    /^dr\.?\s+\w+\s*[:]\s*/i,
    /^psych(ologist|iatrist)?\s*[:]\s*/i,
  ];
  
  for (const pattern of patterns) {
    if (pattern.test(line)) {
      return line.replace(pattern, '').trim();
    }
  }
  
  return line.trim();
}

/**
 * Detects speakers from a full transcript
 * Returns segments with speaker attribution
 */
export function detectSpeakers(transcript: string): SpeakerSegment[] {
  const lines = transcript.split('\n');
  const segments: SpeakerSegment[] = [];
  
  let currentSpeaker: Speaker = 'Unknown';
  let currentText = '';
  let currentLineStart = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    
    // Skip empty lines
    if (!trimmedLine) {
      if (currentText) {
        currentText += '\n';
      }
      continue;
    }
    
    // Check if this line starts with a speaker label
    const detectedSpeaker = detectSpeakerFromLine(trimmedLine);
    
    if (detectedSpeaker) {
      // Save previous segment if exists
      if (currentText.trim()) {
        segments.push({
          speaker: currentSpeaker,
          text: currentText.trim(),
          lineStart: currentLineStart,
          lineEnd: i - 1,
        });
      }
      
      // Start new segment
      currentSpeaker = detectedSpeaker;
      currentText = removeSpeakerLabel(trimmedLine);
      currentLineStart = i;
    } else {
      // Continue current speaker's text
      currentText += (currentText ? ' ' : '') + trimmedLine;
    }
  }
  
  // Add final segment
  if (currentText.trim()) {
    segments.push({
      speaker: currentSpeaker,
      text: currentText.trim(),
      lineStart: currentLineStart,
      lineEnd: lines.length - 1,
    });
  }
  
  return segments;
}

/**
 * Detects if transcript has alternating turn pattern
 * (assumes speakers alternate without labels)
 */
export function hasAlternatingPattern(transcript: string): boolean {
  const lines = transcript.split('\n').filter((l) => l.trim().length > 0);
  
  // Check if any lines have speaker labels
  const hasLabels = lines.some((line) => detectSpeakerFromLine(line) !== null);
  
  if (hasLabels) {
    return false;
  }
  
  // Check if lines seem to be dialogue (short-medium length, multiple lines)
  if (lines.length < 4) {
    return false;
  }
  
  const avgLineLength = lines.reduce((sum, l) => sum + l.length, 0) / lines.length;
  
  // Dialogue typically has shorter lines (< 500 chars average)
  return avgLineLength < 500;
}

/**
 * Applies alternating speaker pattern to unlabeled transcript
 * Assumes therapist speaks first
 */
export function applyAlternatingPattern(
  transcript: string,
  therapistFirst = true
): SpeakerSegment[] {
  const lines = transcript.split('\n').filter((l) => l.trim().length > 0);
  const segments: SpeakerSegment[] = [];
  
  let isTherapistTurn = therapistFirst;
  
  for (let i = 0; i < lines.length; i++) {
    segments.push({
      speaker: isTherapistTurn ? 'Therapist' : 'Client',
      text: lines[i].trim(),
      lineStart: i,
      lineEnd: i,
    });
    isTherapistTurn = !isTherapistTurn;
  }
  
  return segments;
}

/**
 * Main function to detect and assign speakers
 * Handles both labeled and unlabeled transcripts
 */
export function assignSpeakers(transcript: string): SpeakerSegment[] {
  // First try to detect labeled speakers
  const segments = detectSpeakers(transcript);
  
  // Check if we found any labeled segments
  const hasLabeledSpeakers = segments.some(
    (s) => s.speaker !== 'Unknown'
  );
  
  if (hasLabeledSpeakers) {
    return segments;
  }
  
  // If no labels found and looks like alternating dialogue
  if (hasAlternatingPattern(transcript)) {
    return applyAlternatingPattern(transcript);
  }
  
  // Return as-is with Unknown speaker
  return segments;
}

/**
 * Gets speaker statistics from segments
 */
export function getSpeakerStats(segments: SpeakerSegment[]): {
  therapistWordCount: number;
  clientWordCount: number;
  therapistTurns: number;
  clientTurns: number;
  unknownWordCount: number;
} {
  const countWords = (text: string) => text.split(/\s+/).filter((w) => w.length > 0).length;
  
  return segments.reduce(
    (stats, segment) => {
      const wordCount = countWords(segment.text);
      
      if (segment.speaker === 'Therapist') {
        stats.therapistWordCount += wordCount;
        stats.therapistTurns += 1;
      } else if (segment.speaker === 'Client') {
        stats.clientWordCount += wordCount;
        stats.clientTurns += 1;
      } else {
        stats.unknownWordCount += wordCount;
      }
      
      return stats;
    },
    {
      therapistWordCount: 0,
      clientWordCount: 0,
      therapistTurns: 0,
      clientTurns: 0,
      unknownWordCount: 0,
    }
  );
}

/**
 * Formats segments back into a labeled transcript
 */
export function formatSegmentsAsTranscript(segments: SpeakerSegment[]): string {
  return segments
    .map((segment) => `${segment.speaker}: ${segment.text}`)
    .join('\n\n');
}

