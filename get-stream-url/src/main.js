import { createHmac } from 'crypto';

export default async ({ req, res, log, error }) => {
    try {
        const { itemId } = JSON.parse(req.body);
        if (!itemId) return res.json({ error: 'Missing itemId' }, 400);

        // Validate user is authenticated via Appwrite session header (SDK does this automatically)
        // If req.headers['x-appwrite-user-id'] is empty, the function will still run but
        // you can add an explicit check here:
        const userId = req.headers['x-appwrite-user-id'];
        if (!userId) return res.json({ error: 'Unauthorized' }, 401);

        const expiresAt = Date.now() + 4 * 60 * 60 * 1000; // 4-hour window
        const sessionKey = createHmac('sha256', process.env.STREAM_SECRET)
            .update(`${userId}:${itemId}:${expiresAt}`)
            .digest('hex');

        // No URL returned — app builds it directly from Jellyfin
        return res.json({ sessionKey, expiresAt });
    } catch (e) {
        error(e.message);
        return res.json({ error: 'Internal error' }, 500);
    }
};