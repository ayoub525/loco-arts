import { Router } from 'express';
import prisma from '../lib/prisma.js';

const router = Router();

// Serve persistently stored images from PostgreSQL
router.get('/:id', async (req, res, next) => {
  try {
    const asset = await prisma.imageAsset.findUnique({
      where: { id: req.params.id },
      select: { data: true, mimeType: true },
    });

    if (!asset) {
      return res.status(404).end();
    }

    res.setHeader('Content-Type', asset.mimeType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(Buffer.from(asset.data));
  } catch (err) {
    next(err);
  }
});

export default router;
