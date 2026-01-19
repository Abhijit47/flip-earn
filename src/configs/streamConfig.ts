import { StreamChat } from 'stream-chat';

const api_key = process.env.STREAM_API_KEY;
const api_secret = process.env.STREAM_SECRET_KEY;

if (!api_key || !api_secret) {
  throw new Error('STREAM_API_KEY and STREAM_API_SECRET must be set');
}

// Initialize Stream Chat server client
export const streamClient = StreamChat.getInstance(api_key, api_secret);
