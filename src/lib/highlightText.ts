import React from 'react';

/**
 * Highlights matching text in a string by wrapping matches in a span with highlight styling
 */
export function highlightText(text: string, query: string): React.ReactNode[] {
  if (!query.trim()) {
    return [text];
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapedQuery})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, index) => {
    const isMatch = regex.test(part);
    regex.lastIndex = 0; // Reset regex state
    
    if (isMatch) {
      return React.createElement(
        'mark',
        {
          key: index,
          className: 'bg-primary/20 text-primary rounded-sm px-1 py-0.5 font-medium'
        },
        part
      );
    }
    return part;
  });
}

/**
 * Checks if a text contains the search query (case insensitive)
 */
export function containsQuery(text: string, query: string): boolean {
  if (!query.trim()) return false;
  return text.toLowerCase().includes(query.toLowerCase());
}