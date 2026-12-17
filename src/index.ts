import {
  Client,
  type OpenAPIConfig,
  OpenAPI,
  type WebhookEvent as GeneratedWebhookEvent,
  type WebhookEventPostExternallyDeleted,
} from '../client';
import crypto from 'crypto';

/** Every webhook delivery body, generated from the API's OpenAPI document. */
export type WebhookEvent = GeneratedWebhookEvent;

export type WebhookEventType = WebhookEvent["type"];

// A Record keyed by the generated types: a missing or unknown event fails to compile.
const WEBHOOK_EVENT_TYPES: Record<WebhookEventType, true> = {
  "post.published": true,
  "post.externally-deleted": true,
  "post-quota.low": true,
  "post-quota.exhausted": true,
  "comment.published": true,
  "comment.received": true,
  "mention.received": true,
  "team.created": true,
  "team.updated": true,
  "team.deleted": true,
  "social-account.created": true,
  "social-account.updated": true,
  "social-account.deleted": true,
  "credit.low-balance": true,
  "credit.exhausted": true,
  "conversation.created": true,
  "conversation.updated": true,
  "conversation.message.created": true,
  "conversation.message.updated": true,
  "conversation.read.updated": true,
};

export const webhookEventTypes = Object.keys(WEBHOOK_EVENT_TYPES) as readonly WebhookEventType[];

/** The profile post that was deleted on the platform, plus where it belongs. */
export type PostExternallyDeletedEventData = WebhookEventPostExternallyDeleted["data"];

class Webhooks {
  constructor() {}

  /**
   * Verify the signature of a webhook request
   * @param body - Stringified body of the webhook request
   * @param signature - The signature passed in the `x-signature` header
   * @param secret - The webhook secret used to sign the request
   * @returns Whether the signature is valid
   */
  private verifySignature(
    body: string,
    signature: string,
    secret: string,
  ): boolean {
    const sig = crypto.createHmac('sha256', secret).update(body).digest('hex');

    return sig === signature;
  }

  /**
   * Construct a webhook event from a request
   * @param rawBody - The raw body of the webhook request
   * @param signature - The signature passed in the `x-signature` header
   * @param secret - The webhook secret used to sign the request
   * @returns Parsed webhook event
   */
  public constructEvent(rawBody: string, signature: string, secret: string) {
    const body = typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody);

  if (!this.verifySignature(body, signature, secret)) {
    throw new Error('Invalid signature');
  }

  return JSON.parse(body) as WebhookEvent;
  }
}

export class Bundlesocial extends Client {
  public webhooks: Webhooks;

  constructor(apiKey: string, options?: OpenAPIConfig) {
    super({
      ...options,
      HEADERS: {
        ...OpenAPI.HEADERS,
        ...options?.HEADERS,
        'x-api-key': apiKey,
      },
    });

    this.webhooks = new Webhooks();
  }
}

export * from '../client/types.gen';
export { ApiError } from '../client/core/ApiError';
export { BaseHttpRequest } from '../client/core/BaseHttpRequest';
export { CancelablePromise, CancelError } from '../client/core/CancelablePromise';
export { OpenAPIConfig, OpenAPI };
