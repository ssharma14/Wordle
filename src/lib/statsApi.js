import { apiFetch, clearToken, getToken } from './auth';

export const getCurrentUser = async () => {
  try {
    if (!getToken()) return null;
    const res = await apiFetch('/api/users/me');
    const data = await res.json();
    // An expired or invalid token comes back as no user: forget it.
    if (!data.user) clearToken();
    return data.user || null;
  } catch (err) {
    console.error('Failed to get current user:', err);
    return null;
  }
};

export const getUserStats = async (userId) => {
  try {
    const res = await apiFetch(`/api/stats?where[user][equals]=${userId}`);
    const data = await res.json();
    return data.docs?.[0] || null;
  } catch (err) {
    console.error('Failed to get stats:', err);
    return null;
  }
};

export const createStats = async (userId, won, guesses) => {
  const guessDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  if (won) {
    guessDistribution[guesses] = 1;
  }

  try {
    const payload = {
      user: userId,
      gamesPlayed: 1,
      gamesWon: won ? 1 : 0,
      currentStreak: won ? 1 : 0,
      maxStreak: won ? 1 : 0,
      guessDistribution,
    };
    const res = await apiFetch('/api/stats', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error('Failed to create stats:', data);
    }
    return res.ok;
  } catch (err) {
    console.error('Failed to create stats:', err);
    return false;
  }
};

export const updateStats = async (statsId, currentStats, won, guesses) => {
  const gamesPlayed = (currentStats.gamesPlayed || 0) + 1;
  const gamesWon = (currentStats.gamesWon || 0) + (won ? 1 : 0);
  const currentStreak = won ? (currentStats.currentStreak || 0) + 1 : 0;
  const maxStreak = Math.max(currentStats.maxStreak || 0, currentStreak);

  const guessDistribution = currentStats.guessDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  if (won && guesses >= 1 && guesses <= 6) {
    guessDistribution[guesses] = (guessDistribution[guesses] || 0) + 1;
  }

  try {
    const res = await apiFetch(`/api/stats/${statsId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        gamesPlayed,
        gamesWon,
        currentStreak,
        maxStreak,
        guessDistribution,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error('Failed to update stats:', err);
    return false;
  }
};

export const saveGameResult = async (won, guesses) => {
  const user = await getCurrentUser();

  if (!user) {
    return false;
  }

  const existingStats = await getUserStats(user.id);

  if (existingStats) {
    return await updateStats(existingStats.id, existingStats, won, guesses);
  } else {
    return await createStats(user.id, won, guesses);
  }
};
