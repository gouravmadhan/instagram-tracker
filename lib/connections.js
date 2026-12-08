import { scopedId } from './scopedId.js';

/**
 * The full followers / following lists from the current snapshot (the one
 * created by the latest upload), as [{ username, url }] rows.
 */
export async function loadConnections(db, userId) {
  const snapshots = db.collection('snapshots');
  const [followersDoc, followingDoc] = await Promise.all([
    snapshots.findOne({ _id: scopedId(userId, 'followers_current') }),
    snapshots.findOne({ _id: scopedId(userId, 'following_current') }),
  ]);

  const rows = (doc) =>
    (doc?.usernames || []).map((username) => ({
      username,
      url: doc.map?.[username] || `https://www.instagram.com/${username}`,
    }));

  return {
    hasCurrent: Boolean(followersDoc && followingDoc),
    updatedAt: followersDoc?.updatedAt || null,
    followers: rows(followersDoc),
    following: rows(followingDoc),
  };
}
