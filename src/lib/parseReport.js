// Parses the weekly report text returned by the generate-report edge function:
// WEEK IN REVIEW: ...
// WHAT YOUR BODY IS TELLING YOU: ...
// YOUR PATTERNS: ...
// FOCUS FOR NEXT WEEK: ...
// YOUR SIGNAL THIS WEEK: ...
export function parseReport(text) {
  const extract = (regex) => {
    const match = text.match(regex);
    return match ? match[1].trim() : "";
  };

  return {
    weekInReview: extract(/WEEK IN REVIEW:\s*([\s\S]*?)(?=\nWHAT YOUR BODY|\n*$)/i),
    bodyTelling: extract(/WHAT YOUR BODY IS TELLING YOU:\s*([\s\S]*?)(?=\nYOUR PATTERNS|\n*$)/i),
    patterns: extract(/YOUR PATTERNS:\s*([\s\S]*?)(?=\nFOCUS FOR NEXT WEEK|\n*$)/i),
    focusNextWeek: extract(/FOCUS FOR NEXT WEEK:\s*([\s\S]*?)(?=\nYOUR SIGNAL THIS WEEK|\n*$)/i),
    signalThisWeek: extract(/YOUR SIGNAL THIS WEEK:\s*([\s\S]*?)$/i),
  };
}
