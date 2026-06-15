export interface ParsedResponse {
  context: string;
  step1: string;
  step2: string;
  step3: string;
  avoid: string;
  predict: string;
}

// Parses Claude's structured response:
// CONTEXT: ...
// STEP 1 | RIGHT NOW: ...
// STEP 2 | IN 10-15 MIN: ...
// STEP 3 | NEXT 1-2 HRS: ...
// AVOID: ...
// PREDICT: ...
export function parseCoachResponse(text: string): ParsedResponse {
  const extract = (regex: RegExp): string => {
    const match = text.match(regex);
    return match ? match[1].trim() : "";
  };

  return {
    context: extract(/CONTEXT:\s*([\s\S]*?)(?=\nSTEP 1|\n*$)/i),
    step1: extract(/STEP 1[^:]*:\s*([\s\S]*?)(?=\nSTEP 2|\n*$)/i),
    step2: extract(/STEP 2[^:]*:\s*([\s\S]*?)(?=\nSTEP 3|\n*$)/i),
    step3: extract(/STEP 3[^:]*:\s*([\s\S]*?)(?=\nAVOID|\n*$)/i),
    avoid: extract(/AVOID:\s*([\s\S]*?)(?=\nPREDICT|\n*$)/i),
    predict: extract(/PREDICT:\s*([\s\S]*?)$/i),
  };
}
