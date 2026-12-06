import { Router } from 'express';
import prisma from '../../lib/prisma.js';
import { uploadProducts } from '../../middleware/upload.js';

const router = Router();

async function persistUploadedImages(files, startOrder = 0) {
  if (!files || files.length === 0) return [];
  const created = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const asset = await prisma.imageAsset.create({
      data: {
        mimeType: f.mimetype || 'image/jpeg',
        data: f.buffer,
      },
      select: { id: true },
    });
    created.push({
      url: `/api/images/${asset.id}`,
      sortOrder: startOrder + i,
    });
  }
  return created;
}

async function cleanupOrphanedAssets(urls) {
  const assetUrls = (urls || []).filter((u) => typeof u === 'string' && u.startsWith('/api/images/'));
  for (const url of assetUrls) {
    const stillUsed = await prisma.productImage.count({ where: { url } });
    if (stillUsed === 0) {
      const assetId = url.replace('/api/images/', '');
      await prisma.imageAsset.deleteMany({ where: { id: assetId } });
    }
  }
}

// List all products (admin)
router.get('/', async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (category) where.categoryId = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          images: { orderBy: { sortOrder: 'asc' }, take: 1 },
          variants: true,
          category: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit),
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      products,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
});

// Get single product for editing
router.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: { size: 'asc' } },
        category: true,
      },
    });
    if (!product) return res.status(404).json({ error: 'Produit non trouvé' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// Create product
router.post('/', uploadProducts, async (req, res, next) => {
  try {
    const { name, description, price, oldPrice, categoryId, isFeatured, isNew, isActive, variants } = req.body;

    // Generate slug
    const slug = name
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Check slug uniqueness
    const existing = await prisma.product.findUnique({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    // Parse variants
    let parsedVariants = [];
    if (variants) {
      try { parsedVariants = JSON.parse(variants); } catch { parsedVariants = []; }
    }

    // Persist uploaded images in PostgreSQL
    const images = await persistUploadedImages(req.files, 0);

    const product = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        description: description || null,
        price: parseFloat(price),
        oldPrice: oldPrice ? parseFloat(oldPrice) : null,
        categoryId,
        isFeatured: isFeatured === 'true' || isFeatured === true,
        isNew: isNew === 'true' || isNew === true || isNew === undefined,
        isActive: isActive === 'true' || isActive === true || isActive === undefined,
        images: { create: images },
        variants: {
          create: parsedVariants.map((v) => ({
            size: v.size,
            color: v.color || 'Noir',
            stock: parseInt(v.stock) || 0,
            isAvailable: parseInt(v.stock) > 0,
          })),
        },
      },
      include: {
        images: true,
        variants: true,
        category: true,
      },
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// Update product
router.put('/:id', uploadProducts, async (req, res, next) => {
  try {
    const { name, description, price, oldPrice, categoryId, isFeatured, isNew, isActive, variants } = req.body;

    const updateData = {};
    if (name !== undefined) {
      updateData.name = name;
      const slug = name
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const existing = await prisma.product.findFirst({
        where: { slug, id: { not: req.params.id } },
      });
      updateData.slug = existing ? `${slug}-${Date.now()}` : slug;
    }
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (oldPrice !== undefined) updateData.oldPrice = oldPrice ? parseFloat(oldPrice) : null;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    if (isFeatured !== undefined) updateData.isFeatured = isFeatured === 'true' || isFeatured === true;
    if (isNew !== undefined) updateData.isNew = isNew === 'true' || isNew === true;
    if (isActive !== undefined) updateData.isActive = isActive === 'true' || isActive === true;

    // Handle new uploaded images (persisted in PostgreSQL)
    if (req.files && req.files.length > 0) {
      const existingImages = await prisma.productImage.count({ where: { productId: req.params.id } });
      const persisted = await persistUploadedImages(req.files, existingImages);
      await prisma.productImage.createMany({
        data: persisted.map((img) => ({
          productId: req.params.id,
          url: img.url,
          sortOrder: img.sortOrder,
        })),
      });
    }

    // Handle variants update
    if (variants) {
      let parsedVariants = [];
      try { parsedVariants = JSON.parse(variants); } catch { /* ignore */ }

      for (const v of parsedVariants) {
        if (v.id) {
          await prisma.productVariant.update({
            where: { id: v.id },
            data: {
              stock: parseInt(v.stock) || 0,
              isAvailable: v.isAvailable !== undefined ? v.isAvailable : parseInt(v.stock) > 0,
              color: v.color || undefined,
            },
          });
        } else {
          await prisma.productVariant.create({
            data: {
              productId: req.params.id,
              size: v.size,
              color: v.color || 'Noir',
              stock: parseInt(v.stock) || 0,
              isAvailable: parseInt(v.stock) > 0,
            },
          });
        }
      }
    }

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData,
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: { size: 'asc' } },
        category: true,
      },
    });

    res.json(product);
  } catch (err) {
    next(err);
  }
});

// Delete product (permanently delete any product from the site)
router.delete('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { images: { select: { url: true } } },
    });
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé' });
    }

    const imageUrls = product.images.map((img) => img.url);

    await prisma.$transaction(async (tx) => {
      // Preserve historical order item snapshots while detaching FK links
      await tx.orderItem.updateMany({
        where: { productId: req.params.id },
        data: { productId: null, variantId: null },
      });
      await tx.product.delete({ where: { id: req.params.id } });
    });

    await cleanupOrphanedAssets(imageUrls);

    res.json({ message: 'Produit supprimé définitivement du site' });
  } catch (err) {
    next(err);
  }
});

// Duplicate product
router.post('/:id/duplicate', async (req, res, next) => {
  try {
    const original = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { variants: true, images: true },
    });
    if (!original) return res.status(404).json({ error: 'Produit non trouvé' });

    const slug = `${original.slug}-copie-${Date.now()}`;
    const product = await prisma.product.create({
      data: {
        name: `${original.name} (Copie)`,
        slug,
        description: original.description,
        price: original.price,
        oldPrice: original.oldPrice,
        categoryId: original.categoryId,
        isFeatured: false,
        isNew: false,
        isActive: false,
        variants: {
          create: original.variants.map((v) => ({
            size: v.size,
            color: v.color,
            stock: 0,
            isAvailable: false,
          })),
        },
        images: {
          create: original.images.map((img) => ({
            url: img.url,
            sortOrder: img.sortOrder,
          })),
        },
      },
      include: { variants: true, images: true, category: true },
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// Toggle visibility
router.patch('/:id/toggle-status', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { id: req.params.id } });
    if (!product) return res.status(404).json({ error: 'Produit non trouvé' });

    const updated = await prisma.product.update({
      where: { id: req.params.id },
      data: { isActive: !product.isActive },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Delete image
router.delete('/:id/images/:imageId', async (req, res, next) => {
  try {
    const image = await prisma.productImage.findUnique({ where: { id: req.params.imageId } });
    if (image) {
      await prisma.productImage.delete({ where: { id: req.params.imageId } });
      await cleanupOrphanedAssets([image.url]);
    }
    res.json({ message: 'Image supprimée' });
  } catch (err) {
    next(err);
  }
});

// Add images to product
router.post('/:id/images', uploadProducts, async (req, res, next) => {
  try {
    const existingCount = await prisma.productImage.count({ where: { productId: req.params.id } });
    const persisted = await persistUploadedImages(req.files, existingCount);
    if (persisted.length > 0) {
      await prisma.productImage.createMany({
        data: persisted.map((img) => ({
          productId: req.params.id,
          url: img.url,
          sortOrder: img.sortOrder,
        })),
      });
    }
    const allImages = await prisma.productImage.findMany({
      where: { productId: req.params.id },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(allImages);
  } catch (err) {
    next(err);
  }
});

export default router;
