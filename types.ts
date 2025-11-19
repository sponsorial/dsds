export interface EpicTokenResponse {
  access_token: string;
  expires_in: number;
  expires_at: string;
  token_type: string;
  account_id: string;
  client_id: string;
  internal_client: boolean;
  client_service: string;
  displayName: string;
  app: string;
  in_app_id: string;
  device_id: string;
}

export interface EpicErrorResponse {
  errorCode: string;
  errorMessage: string;
  numericErrorCode: number;
  originatingService: string;
  intent: string;
}

export interface FriendCode {
  code: string;
  status: string;
  dateCreated: string;
  redeemed: boolean;
  // Add other potential fields returned by the API
  [key: string]: any;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export type CodeType = 'epic' | 'xbox';