export const HCA = process.env.HCA_URL || 'https://auth.hackclub.com';
export const appUrl = (req) => (process.env.APP_URL || new URL(req.url).origin).replace(/\/$/, '');
