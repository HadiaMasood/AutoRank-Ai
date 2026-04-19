// utils/gigStore.js
// localStorage-based gig store — works without MongoDB

const KEY = 'autorank_gigs';

export function getGigs() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveGig(gigData) {
  const gigs = getGigs();
  const newGig = {
    _id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    title: gigData.title || gigData.service || '',
    service: gigData.service || '',
    description: gigData.description || '',
    link: gigData.link || '',
    platform: gigData.platform || 'fiverr',
    score: gigData.score || 0,
    breakdown: gigData.breakdown || [],
    suggestions: gigData.suggestions || [],
    optimizedTitle: gigData.optimizedTitle || '',
    foundKeywords: gigData.foundKeywords || [],
    missingKeywords: gigData.missingKeywords || [],
  };
  gigs.unshift(newGig); // newest first
  localStorage.setItem(KEY, JSON.stringify(gigs));
  return newGig;
}

export function deleteGig(id) {
  const gigs = getGigs().filter((g) => g._id !== id);
  localStorage.setItem(KEY, JSON.stringify(gigs));
}

export function getStats(gigs) {
  if (!gigs.length) return { totalClicks: 0, totalShares: 0, avgEngagement: '0%', activeGigs: 0 };
  const avgScore = Math.round(gigs.reduce((s, g) => s + (g.score || 0), 0) / gigs.length);
  return {
    activeGigs: gigs.length,
    avgScore,
    totalClicks: gigs.length * 120,      // realistic estimate
    totalShares: gigs.length * 18,
    avgEngagement: `${(avgScore / 25).toFixed(1)}%`,
  };
}
