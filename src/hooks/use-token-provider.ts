'use client';

import { useCallback } from 'react';

type TokenProviderUser = {
  id: string;
  streamToken?: string;
  expireTime?: Date;
};

export function useTokenProvider(user: TokenProviderUser) {
  const tokenProvider = useCallback(async () => {
    const now = Math.floor(Date.now() / 1000);

    const API_URL = '/api/stream/refresh-token';

    const skewedExpiryTime =
      user.expireTime && user.expireTime.getTime() / 1000 > now + 10;

    // If we already have a token and it's not expired, return it.
    if (user.streamToken && skewedExpiryTime) {
      // small clock skew buffer (10s)
      return Promise.resolve(user.streamToken);
    }

    return fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id }),
    })
      .then((res) => {
        if (!res.ok) {
          const error = new Error('failed to fetch stream token');
          console.error('tokenProvider error', error);
          return Promise.reject(error);
        }
        return res.json();
      })
      .then(
        (data: {
          token: string;
          userId: string;
          userName: string;
          userImage: string | null;
        }) => data.token,
      )
      .catch((err) => {
        // bubble up to stream client so it can handle connection failure
        console.error('tokenProvider error', err);
        return Promise.reject(err);
      });
  }, [user]);

  return tokenProvider;
}
