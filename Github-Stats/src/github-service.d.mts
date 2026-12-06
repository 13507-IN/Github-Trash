export interface WrappedPayload {
  year: number;
  isSample: boolean;
  source: string;
  profile: {
    login: string;
    name?: string | null;
    avatar_url?: string;
    html_url?: string;
    [key: string]: unknown;
  };
  calendar: Record<string, unknown>;
  languages: Record<string, unknown>;
  repoStats: Record<string, unknown>;
  collaboration: Record<string, unknown>;
  events: unknown[];
  reportCard: Record<string, unknown>;
  archetype: Record<string, unknown>;
  [key: string]: unknown;
}

export class GitHubServiceError extends Error {
  statusCode: number;
  code: string;
}

export function getWrappedData(
  usernameInput: string,
  options?: { year?: number; token?: string | null }
): Promise<WrappedPayload>;
