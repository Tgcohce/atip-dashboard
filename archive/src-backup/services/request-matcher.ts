import { ParsedMail } from 'mailparser';
import { db, requests } from '../db';
import { like, or, eq } from 'drizzle-orm';

export interface EmailMatch {
  requestId: number;
  confidence: 'high' | 'medium' | 'low';
  matchReason: string;
}

export async function matchEmailToRequest(
  email: ParsedMail
): Promise<EmailMatch | null> {
  const subject = email.subject || '';
  const body = email.text || '';
  const from = email.from?.text || '';

  console.log(`Attempting to match email: ${subject}`);

  // Try to extract reference number from subject or body
  const referenceNumber = extractReferenceNumber(subject, body);
  
  if (referenceNumber) {
    const request = await db.query.requests.findFirst({
      where: eq(requests.referenceNumber, referenceNumber),
    });

    if (request) {
      console.log(`High confidence match: reference number ${referenceNumber}`);
      return {
        requestId: request.id,
        confidence: 'high',
        matchReason: `Reference number match: ${referenceNumber}`,
      };
    }
  }

  // Try to match by department in from address and subject keywords
  const allRequests = await db.query.requests.findMany({
    where: eq(requests.status, 'submitted'),
  });

  for (const request of allRequests) {
    const score = calculateMatchScore(request, { subject, body, from });
    
    if (score > 0.7) {
      console.log(`High confidence match: score ${score}`);
      return {
        requestId: request.id,
        confidence: 'high',
        matchReason: `Content similarity score: ${score.toFixed(2)}`,
      };
    } else if (score > 0.4) {
      console.log(`Medium confidence match: score ${score}`);
      return {
        requestId: request.id,
        confidence: 'medium',
        matchReason: `Content similarity score: ${score.toFixed(2)}`,
      };
    }
  }

  console.log('No match found');
  return null;
}

function extractReferenceNumber(subject: string, body: string): string | null {
  const text = `${subject} ${body}`;
  
  // Common patterns for ATI reference numbers
  const patterns = [
    /(?:ref(?:erence)?|file|request)[\s#:]*([A-Z0-9\-]+)/i,
    /ATI[P]?[\s\-#:]*([A-Z0-9\-]+)/i,
    /\b([A-Z]{2,4}\-\d{4,6}\-\d{2,6})\b/i,
    /\b(\d{4,6}\-\d{2,6})\b/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return null;
}

function calculateMatchScore(
  request: typeof requests.$inferSelect,
  email: { subject: string; body: string; from: string }
): number {
  let score = 0;

  // Check department match in from address
  if (email.from.toLowerCase().includes(request.department.toLowerCase())) {
    score += 0.4;
  }

  // Check subject keywords
  const subjectWords = request.subject.toLowerCase().split(' ');
  const emailSubject = email.subject.toLowerCase();
  
  let matchingWords = 0;
  for (const word of subjectWords) {
    if (word.length > 3 && emailSubject.includes(word)) {
      matchingWords++;
    }
  }
  
  if (subjectWords.length > 0) {
    score += (matchingWords / subjectWords.length) * 0.4;
  }

  // Check if requester email is in the recipient list
  if (email.body.toLowerCase().includes(request.requesterEmail.toLowerCase())) {
    score += 0.2;
  }

  return score;
}
