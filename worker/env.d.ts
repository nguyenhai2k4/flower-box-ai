import type { FloristAgent } from './floristAgent';

export interface Env {
  AI: Ai;
  FloristAgent: DurableObjectNamespace<FloristAgent>;
  MEDIA_BUCKET?: R2Bucket;
  ASSETS: Fetcher;
  FLORIST_CHAT_MODEL?: string;
  FLORIST_IMAGE_MODEL?: string;
}
