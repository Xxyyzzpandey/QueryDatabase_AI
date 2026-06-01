/**
 * @param {string} dbType - 'postgres', 'mysql', or 'mongodb'
 * @param {string} query - The raw generated query string or JSON string stringified
 * @returns {Object} - { safe: boolean, reason: string|null }
 */
export function validateQuerySafety(dbType, query) {
  if (!query) {
    return { safe: false, reason: "Query payload context is empty." };
  }

  const dbTypeLower = dbType.toLowerCase();
  
  const cleanQueryUpper = query.trim().toUpperCase();
  
  const cleanQueryLower = query.trim().toLowerCase();

  if (['postgres', 'mysql'].includes(dbTypeLower)) {
    const forbiddenKeywords = [
      'DROP', 
      'TRUNCATE', 
      'ALTER SYSTEM',
      'ALTER TABLE', 
      'GRANT', 
      'REVOKE', 
      'VACUUM'
    ];

    for (const keyword of forbiddenKeywords) {
      if (cleanQueryUpper.includes(keyword)) {
        return { 
          safe: false, 
          reason: `Security Violation: Use of forbidden system command keyword '${keyword}' detected.` 
        };
      }
    }
  }

  if (dbTypeLower === 'mongodb') {
    const forbiddenMongoKeywords = [
      '$eval', 
      'dropdatabase', 
      'dropcollection', 
      'createuser', 
      'dropuser',
      'remove'
    ];

    for (const keyword of forbiddenMongoKeywords) {
      if (cleanQueryLower.includes(keyword)) {
        return { 
          safe: false, 
          reason: `Security Violation: Use of dangerous MongoDB internal structural operation '${keyword}' detected.` 
        };
      }
    }
  }
  return { safe: true, reason: null };
}