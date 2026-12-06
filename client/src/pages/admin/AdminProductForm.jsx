import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../../lib/axios';
import { ConfirmModal } from '../../components/ui/Modal';
import SmartImage from '../../components/ui/SmartImage';
import toast from 'react-hot-toast';

async function compressImageIfNeeded(file) {
  if (!file || !file.type.startsWith('image/') || file.size <= 1.2 * 1024 * 1024) {
    return file;
  }
  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          const baseName = file.name.replace(/\.[^.]+$/, '');
          resolve(new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        0.85
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

const DEFAULT_SIZES = ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'];

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    oldPrice: '',
    categoryId: '',
    isFeatured: false,
    isNew: true,
    isActive: true,
  });

  const [variants, setVariants] = useState(
    DEFAULT_SIZES.map(size => ({ size, color: 'Noir', stock: 5, isAvailable: true }))
  );

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories').then(r => r.data),
  });

  const { data: productData, isSuccess } = useQuery({
    queryKey: ['admin-product', id],
    queryFn: () => api.get(`/admin/products/${id}`).then(r => r.data),
    enabled: isEdit,
  });

  useEffect(() => {
    if (isEdit && isSuccess && productData) {
      setForm({
        name: productData.name || '',
        description: productData.description || '',
        price: productData.price?.toString() || '',
        oldPrice: productData.oldPrice?.toString() || '',
        categoryId: productData.categoryId || '',
        isFeatured: Boolean(productData.isFeatured),
        isNew: Boolean(productData.isNew),
        isActive: Boolean(productData.isActive),
      });

      if (productData.variants?.length > 0) {
        setVariants(productData.variants.map(v => ({
          id: v.id,
          size: v.size,
          color: v.color || 'Noir',
          stock: v.stock,
          isAvailable: v.isAvailable,
        })));
      }

      if (productData.images?.length > 0) {
        setExistingImages(productData.images);
      }
    } else if (!isEdit && categories?.length > 0 && !form.categoryId) {
      setForm(prev => ({ ...prev, categoryId: categories[0].id }));
    }
  }, [isEdit, isSuccess, productData, categories]);

  const handleVariantStockChange = (idx, value) => {
    const qty = parseInt(value) || 0;
    setVariants(prev => prev.map((v, i) => (
      i === idx ? { ...v, stock: qty, isAvailable: qty > 0 } : v
    )));
  };

  const handleVariantToggleAvailable = (idx) => {
    setVariants(prev => prev.map((v, i) => {
      if (i === idx) {
        const nextAvail = !v.isAvailable;
        return {
          ...v,
          isAvailable: nextAvail,
          stock: nextAvail && v.stock === 0 ? 1 : v.stock,
        };
      }
      return v;
    }));
  };

  const handleMarkAllOOS = () => {
    setVariants(prev => prev.map(v => ({ ...v, stock: 0, isAvailable: false })));
  };

  const handleAddSizeRow = () => {
    const customSize = prompt('Entrez la pointure à ajouter (ex: 35, 47) :');
    if (customSize) {
      setVariants(prev => [...prev, { size: customSize.trim(), color: 'Noir', stock: 5, isAvailable: true }]);
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!window.confirm('Supprimer cette photo ?')) return;
    try {
      await api.delete(`/admin/products/${id}/images/${imageId}`);
      setExistingImages(prev => prev.filter(img => img.id !== imageId));
      toast.success('Photo supprimée');
    } catch {
      toast.error('Erreur lors de la suppression de la photo');
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('description', form.description);
      formData.append('price', form.price);
      if (form.oldPrice) formData.append('oldPrice', form.oldPrice);
      formData.append('categoryId', form.categoryId);
      formData.append('isFeatured', form.isFeatured);
      formData.append('isNew', form.isNew);
      formData.append('isActive', form.isActive);
      formData.append('variants', JSON.stringify(variants));

      for (const file of selectedFiles) {
        const optimized = await compressImageIfNeeded(file);
        formData.append('images', optimized);
      }

      if (isEdit) {
        return api.put(`/admin/products/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      return api.post('/admin/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success(isEdit ? 'Produit mis à jour' : 'Produit créé avec succès');
      navigate('/admin/produits');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Erreur lors de la sauvegarde');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/admin/products/${id}`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success(res.data?.message || 'Produit supprimé définitivement');
      navigate('/admin/produits');
    },
    onError: (err) => toast.error(err.response?.data?.error || 'Erreur lors de la suppression'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.categoryId) {
      return toast.error('Veuillez remplir les champs obligatoires');
    }
    saveMutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-4xl pb-16">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <Link to="/admin/produits" className="text-xs uppercase font-heading font-bold text-neutral-400 hover:text-white mb-1 block">
            ← {t('admin.products')}
          </Link>
          <h1 className="font-heading font-black text-3xl text-white">
            {isEdit ? t('admin.editProduct') : t('admin.addProduct')}
          </h1>
        </div>
        {isEdit && (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="bg-red-600 hover:bg-red-500 text-white px-4 py-2.5 text-xs font-heading font-bold uppercase tracking-wider transition-colors"
          >
            🗑️ Supprimer ce produit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Infos de base */}
        <div className="dark-card p-6 space-y-4">
          <h2 className="font-heading font-bold text-sm uppercase tracking-wide text-white">
            1. Informations de base
          </h2>

          <div>
            <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.productName')} *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full dark-input px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.productPrice')} *</label>
              <input
                type="number"
                step="0.1"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full dark-input px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.oldPrice')}</label>
              <input
                type="number"
                step="0.1"
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                className="w-full dark-input px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.category')} *</label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full dark-input px-4 py-2.5 text-sm"
              >
                <option value="">Sélectionnez...</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1 text-neutral-300">{t('admin.productDesc')}</label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full dark-input px-4 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-2 text-neutral-200">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="accent-white w-4 h-4"
              />
              ⭐ {t('admin.featured')}
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.isNew}
                onChange={(e) => setForm({ ...form, isNew: e.target.checked })}
                className="accent-white w-4 h-4"
              />
              🔥 {t('admin.newProduct')}
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-white w-4 h-4"
              />
              👁️ {t('admin.visible')} sur la boutique
            </label>
          </div>
        </div>

        {/* Photos */}
        <div className="dark-card p-6 space-y-4">
          <h2 className="font-heading font-bold text-sm uppercase tracking-wide text-white">
            2. {t('admin.photos')}
          </h2>

          {existingImages.length > 0 && (
            <div>
              <p className="text-xs text-neutral-400 mb-2">Photos actuelles :</p>
              <div className="flex flex-wrap gap-4">
                {existingImages.map((img) => (
                  <div key={img.id} className="relative w-24 h-28 border border-neutral-800 overflow-hidden group bg-black">
                    <SmartImage
                      src={img.url}
                      alt=""
                      className="w-full h-full object-cover"
                      logoClassName="w-8 h-8"
                      fallbackLabel="Expirée"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteImage(img.id)}
                      className="absolute top-1 right-1 bg-black/80 text-white w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 z-10"
                      title="Supprimer"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-2 border-dashed border-neutral-700 p-6 text-center bg-black">
            <input
              type="file"
              multiple
              accept="image/png, image/jpeg, image/webp"
              onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
              className="text-sm text-neutral-400 file:mr-4 file:py-2 file:px-4 file:border-0 file:text-xs file:font-bold file:bg-white file:text-black hover:file:bg-neutral-200 cursor-pointer"
            />
            <p className="text-xs text-neutral-500 mt-2">
              Format : JPG, PNG ou WebP (max 10 Mo) · Stockage permanent en base de données.
            </p>
            {selectedFiles.length > 0 && (
              <div className="mt-4">
                <p className="text-xs font-bold text-emerald-400 mb-2">
                  {selectedFiles.length} nouvelle(s) photo(s) prête(s) à être envoyée(s) :
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  {selectedFiles.map((f, i) => (
                    <div key={i} className="w-16 h-20 border border-neutral-700 overflow-hidden bg-neutral-900">
                      <img src={URL.createObjectURL(f)} alt={f.name} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tailles et Stock */}
        <div className="dark-card p-6 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h2 className="font-heading font-bold text-sm uppercase tracking-wide text-white">
                3. {t('admin.sizesStock')}
              </h2>
              <p className="text-xs text-neutral-400">
                Chaque pointure a son propre stock. Si la quantité est à 0, elle est marquée épuisée.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleMarkAllOOS}
                className="text-xs uppercase font-heading font-bold text-red-400 border border-red-800/70 px-3 py-1.5 hover:bg-red-950/50"
              >
                {t('admin.markAllOOS')}
              </button>
              <button
                type="button"
                onClick={handleAddSizeRow}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                + Ajouter une pointure
              </button>
            </div>
          </div>

          <div className="border border-neutral-800 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black border-b border-neutral-800 text-xs uppercase font-heading text-neutral-400">
                <tr>
                  <th className="p-3">Pointure</th>
                  <th className="p-3">Quantité en stock</th>
                  <th className="p-3">État</th>
                  <th className="p-3 text-right">Action rapide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {variants.map((v, idx) => (
                  <tr key={idx} className={!v.isAvailable || v.stock === 0 ? 'bg-black/40 text-neutral-500' : 'text-white'}>
                    <td className="p-3 font-bold font-heading">{v.size}</td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        value={v.stock}
                        onChange={(e) => handleVariantStockChange(idx, e.target.value)}
                        className="w-24 dark-input px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-0.5 font-bold ${
                        v.isAvailable && v.stock > 0
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-red-500/15 text-red-300 border border-red-500/30'
                      }`}>
                        {v.isAvailable && v.stock > 0 ? 'En stock' : 'Épuisé'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleVariantToggleAvailable(idx)}
                        className="text-xs uppercase font-heading underline font-bold text-neutral-300 hover:text-white"
                      >
                        {v.isAvailable ? 'Basculer en épuisé' : 'Réactiver'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="btn-primary py-3 px-8 text-sm disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Enregistrement...' : t('admin.save')}
          </button>
          <Link to="/admin/produits" className="btn-secondary py-3 px-8 text-sm">
            {t('admin.cancel')}
          </Link>
        </div>
      </form>

      <ConfirmModal
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        isLoading={deleteMutation.isPending}
        title="Supprimer ce produit"
        message={`Voulez-vous supprimer définitivement "${form.name}" du site ?`}
        confirmText="Supprimer définitivement"
      />
    </div>
  );
}
