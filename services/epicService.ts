import { EpicTokenResponse, FriendCode, CodeType } from '../types';

const CLIENT_ID = 'ec684b8c687f479fadea3cb2ad83f5c6';
const CLIENT_SECRET = 'e1f31c211f28413186262d37a13fc84d';
const TOKEN_URL = 'https://account-public-service-prod.ol.epicgames.com/account/api/oauth/token';
const FRIEND_CODE_BASE_URL = 'https://fngw-mcp-gc-livefn.ol.epicgames.com/fortnite/api/game/v2/friendcodes';

// Helper to handle headers
const getBasicAuthHeader = () => {
  const creds = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`);
  return `Basic ${creds}`;
};

// Helper for CORS Proxying
const wrapUrl = (url: string, useProxy: boolean) => {
  if (useProxy) {
    // Using a common public CORS proxy for demonstration purposes.
    // In a production app, you would host your own proxy.
    return `https://corsproxy.io/?${encodeURIComponent(url)}`;
  }
  return url;
};

export const exchangeAuthCodeForToken = async (
  authCode: string,
  useProxy: boolean
): Promise<EpicTokenResponse> => {
  const params = new URLSearchParams();
  params.append('grant_type', 'authorization_code');
  params.append('code', authCode);

  const response = await fetch(wrapUrl(TOKEN_URL, useProxy), {
    method: 'POST',
    headers: {
      'Authorization': getBasicAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ errorMessage: response.statusText }));
    throw new Error(errorData.errorMessage || `Token exchange failed: ${response.status}`);
  }

  return response.json();
};

export const fetchFriendCodes = async (
  accountId: string,
  accessToken: string,
  codeType: CodeType,
  useProxy: boolean
): Promise<FriendCode[]> => {
  const url = `${FRIEND_CODE_BASE_URL}/${accountId}/${codeType}`;
  
  const response = await fetch(wrapUrl(url, useProxy), {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ errorMessage: response.statusText }));
    throw new Error(errorData.errorMessage || `Fetching codes failed: ${response.status}`);
  }

  return response.json();
};