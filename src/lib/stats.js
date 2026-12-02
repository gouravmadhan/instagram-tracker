/**
 * Everything on the dashboard is derived from the analysis the API already
 * returns — nothing is invented. Set arithmetic notes:
 *   mutuals            = followers that are also in following
 *                      = followers - followersNotFollowedBack
 *   new followers (raw)= addedToFollowersOnly + commonAdded
 *   previous followers = followers - newFollowers(raw) + lostFollowers(raw)
 */
export function deriveStats(status) {
  const a = status?.analysis;
  if (!a) return null;

  const followers = a.counts.followers;
  const following = a.counts.following;
  const theyFollowNoReturn = a.followersNotFollowedBack.length;
  const mutuals = followers - theyFollowNoReturn;
  const youFollowNoReturn = following - mutuals;
  const followBackRate = following > 0 ? Math.round((mutuals / following) * 100) : 0;

  const hasPrevious = Boolean(status.hasPrevious);
  const gainedFollowers = a.addedToFollowersOnly.length + a.commonAdded.length;
  const lostFollowers = a.removedFromFollowersOnly.length + a.commonRemoved.length;
  const gainedFollowing = a.addedToFollowingOnly.length + a.commonAdded.length;
  const lostFollowing = a.removedFromFollowingOnly.length + a.commonRemoved.length;

  return {
    followers,
    following,
    pending: a.counts.pending,
    mutuals,
    youFollowNoReturn,
    theyFollowNoReturn,
    followBackRate,
    notFollowingBack: a.notFollowingBack.length,
    newFollowers: a.addedToFollowersOnly.length,
    unfollowers: a.removedFromFollowersOnly.length,
    hasPrevious,
    // Net change vs. the committed baseline (null until a baseline exists).
    followersDelta: hasPrevious ? gainedFollowers - lostFollowers : null,
    followingDelta: hasPrevious ? gainedFollowing - lostFollowing : null,
    previousFollowers: hasPrevious ? followers - gainedFollowers + lostFollowers : null,
    previousFollowing: hasPrevious ? following - gainedFollowing + lostFollowing : null,
    changes: [
      { key: 'newFollowers', label: 'New followers', value: a.addedToFollowersOnly.length, tone: 'success' },
      { key: 'unfollowed', label: 'Unfollowed you', value: a.removedFromFollowersOnly.length, tone: 'danger' },
      { key: 'newFollows', label: 'You followed', value: a.addedToFollowingOnly.length, tone: 'info' },
      { key: 'youUnfollowed', label: 'You unfollowed', value: a.removedFromFollowingOnly.length, tone: 'warning' },
      { key: 'newMutuals', label: 'New mutuals', value: a.commonAdded.length, tone: 'success' },
      { key: 'goneMutuals', label: 'Gone from both', value: a.commonRemoved.length, tone: 'muted' },
    ],
  };
}
