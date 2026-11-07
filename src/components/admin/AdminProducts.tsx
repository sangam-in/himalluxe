import React, { useState, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Check, 
  X, 
  AlertTriangle, 
  Layers,
  Image as ImageIcon,
  UploadCloud,
  CheckCircle2,
  Loader2,
  Cloud,
  Sparkles
} from 'lucide-react';
import { Product, ProductVariant, ProductCategory } from '../../types';
import { uploadImageToCloudinary } from '../../services/api';
import { DEFAULT_PRODUCT_IMAGE, resolveImageUrl } from '../../services/images';

interface AdminProductsProps {
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onSelectProductForEdit?: (product: Product) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Resins & Elixirs',
  'Mountain Honey & Bee',
  'Herbal Infusions',
  'Artisan Apothecary'
];

export const AdminProducts: React.FC<AdminProductsProps> = ({
  products,
  onSaveProduct,
  onDeleteProduct
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isEditing, setIsEditing] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  // Cloudinary image upload states
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = products.filter(p => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchSearch = search === '' || 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.sku.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleStartCreate = () => {
    const newProd: Product = {
      id: 'prod-' + Date.now(),
      name: '',
      subtitle: '',
      description: '',
      category: 'Resins & Elixirs',
      basePrice: 2000,
      stock: 20,
      lowStockThreshold: 10,
      sku: 'HL-' + Math.floor(100 + Math.random() * 900),
      status: 'active',
      image: DEFAULT_PRODUCT_IMAGE,
      origin: 'Himalayas, Nepal',
      benefits: ['Natural vitality support'],
      ritual: 'Consume daily with warm spring water.',
      ingredients: ['100% Pure Natural Himalayan Ingredients'],
      labTested: true,
      variants: [
        { id: 'v1', name: 'Standard Jar', priceDiff: 0, stock: 20, sku: 'HL-VAR-01' }
      ]
    };
    setEditProduct(newProd);
    setUploadMessage(null);
    setUploadError(null);
    setIsEditing(true);
  };

  const handleStartEdit = (prod: Product) => {
    setEditProduct(JSON.parse(JSON.stringify(prod)));
    setUploadMessage(null);
    setUploadError(null);
    setIsEditing(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct || !editProduct.name.trim()) return;
    onSaveProduct(editProduct);
    setIsEditing(false);
    setEditProduct(null);
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editProduct) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, WebP).');
      return;
    }

    try {
      setIsUploadingImage(true);
      setUploadError(null);
      setUploadMessage('Reading and preparing image...');

      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = event.target?.result as string;
        if (!base64Data) {
          setIsUploadingImage(false);
          setUploadError('Failed to read image file');
          return;
        }

        setUploadMessage('Uploading directly to Cloudinary CDN...');
        try {
          const result = await uploadImageToCloudinary(base64Data, 'himalluxe/products');
          const finalUrl = result.secure_url || result.url;
          setEditProduct(prev => prev ? { ...prev, image: finalUrl } : null);
          setUploadMessage(`Successfully uploaded to Cloudinary!`);
        } catch (uploadErr: any) {
          setUploadError(uploadErr?.message || 'Cloudinary upload failed');
        } finally {
          setIsUploadingImage(false);
        }
      };

      reader.onerror = () => {
        setIsUploadingImage(false);
        setUploadError('Failed to read image file');
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setIsUploadingImage(false);
      setUploadError(err?.message || 'Image upload failed');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
            Botanical Product Catalog
          </h2>
          <p className="text-xs text-[#7A8074]">
            Manage formulas, prices, specs, images and safety limits
          </p>
        </div>

        <button
          onClick={handleStartCreate}
          className="px-4 py-2.5 bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#EAE6DF] flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {['All', ...CATEGORIES].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1C3F30] text-white'
                  : 'text-[#6B7065] hover:bg-[#F4F1EA]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#7A8074] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search SKU or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAE6DF] bg-[#FBF9F5] text-[#7A8074] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Product &amp; SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Base Price</th>
                <th className="py-3 px-4">Total Stock</th>
                <th className="py-3 px-4">Low Limit</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EA]">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7A8074]">
                    No botanical items found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isLow = p.stock <= p.lowStockThreshold;
                  return (
                    <tr key={p.id} className="hover:bg-[#FBF9F5] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <img
                              src={resolveImageUrl(p.image)}
                              alt={p.name}
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = resolveImageUrl(DEFAULT_PRODUCT_IMAGE);
                              }}
                              className="w-10 h-10 rounded-lg object-cover bg-[#F7F5F0] border border-[#EAE6DF]"
                            />
                            {p.image?.includes('cloudinary') && (
                              <span 
                                title="Stored on Cloudinary CDN"
                                className="absolute -top-1 -right-1 bg-sky-500 text-white p-0.5 rounded-full shadow-xs"
                              >
                                <Cloud className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="font-medium text-[#1C1E1B] block">{p.name}</span>
                            <div className="flex items-center gap-1.5 font-mono text-[10px] text-[#7A8074]">
                              <span>{p.sku}</span>
                              {p.image?.includes('cloudinary') && (
                                <span className="text-[9px] bg-sky-50 text-sky-700 px-1 rounded font-sans font-medium">Cloudinary</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#52574E]">{p.category}</td>
                      <td className="py-3 px-4 font-semibold text-[#1C1E1B] tabular-nums">
                        Rs. {p.basePrice.toLocaleString()}
                        {p.salePrice && (
                          <span className="text-[11px] text-[#C89B53] block">
                            Sale: Rs. {p.salePrice.toLocaleString()}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold tabular-nums ${isLow ? 'text-red-700' : 'text-[#1C3F30]'}`}>
                          {p.stock} units
                        </span>
                        {isLow && (
                          <span className="text-[10px] text-red-600 block flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Low Stock
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 tabular-nums text-[#7A8074]">
                        {p.lowStockThreshold}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => {
                            const updated = { ...p, status: p.status === 'active' ? 'draft' : 'active' } as Product;
                            onSaveProduct(updated);
                          }}
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                            p.status === 'active' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          onClick={() => handleStartEdit(p)}
                          className="p-1.5 text-[#52574E] hover:text-[#1C3F30] rounded-md hover:bg-[#F4F1EA] transition-colors"
                          title="Edit Product"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete "${p.name}"? This cannot be undone.`)) {
                              onDeleteProduct(p.id);
                            }
                          }}
                          className="p-1.5 text-[#9BA195] hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Edit / Create Modal */}
      {isEditing && editProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-[#FBF9F5] w-full max-w-3xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden my-6 transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EAE6DF] bg-white flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-[#1C3F30]">
                {editProduct.name ? `Edit: ${editProduct.name}` : 'Create New Himalayan Botanical'}
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1 rounded-lg text-[#7A8074] hover:text-[#1C1E1B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
              
              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editProduct.name}
                    onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                    placeholder="e.g. Pure Himalayan Gold Grade Shilajit Resin"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Short Subtitle / Terroir Summary
                  </label>
                  <input
                    type="text"
                    value={editProduct.subtitle}
                    onChange={(e) => setEditProduct({ ...editProduct, subtitle: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                    placeholder="e.g. Wild harvested at 16,500 ft in Upper Dolpo"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Category *
                  </label>
                  <select
                    value={editProduct.category}
                    onChange={(e) => setEditProduct({ ...editProduct, category: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    SKU Identifier *
                  </label>
                  <input
                    type="text"
                    required
                    value={editProduct.sku}
                    onChange={(e) => setEditProduct({ ...editProduct, sku: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono"
                    placeholder="HL-SHJ-001"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Base Price (NPR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editProduct.basePrice}
                    onChange={(e) => setEditProduct({ ...editProduct, basePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Promotional Sale Price (NPR, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editProduct.salePrice || ''}
                    onChange={(e) => setEditProduct({ ...editProduct, salePrice: e.target.value ? Number(e.target.value) : undefined })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono"
                    placeholder="Leave empty for regular price"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Current Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editProduct.stock}
                    onChange={(e) => setEditProduct({ ...editProduct, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Low Stock Alert Threshold *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editProduct.lowStockThreshold}
                    onChange={(e) => setEditProduct({ ...editProduct, lowStockThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono"
                  />
                </div>
              </div>

              {/* Cloudinary Image Storage & Management */}
              <div className="p-4 bg-[#FBF9F5] rounded-xl border border-[#EAE6DF] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Cloud className="w-4 h-4 text-sky-600" />
                    <label className="text-xs font-semibold text-[#1C3F30]">
                      Cloudinary Botanical Image Storage
                    </label>
                  </div>
                  {editProduct.image?.includes('cloudinary') && (
                    <span className="text-[10px] font-medium text-sky-700 bg-sky-100/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Cloudinary CDN Active
                    </span>
                  )}
                </div>

                {/* Upload Zone */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  {/* Current Preview */}
                  <div className="sm:col-span-3 flex flex-col items-center justify-center">
                    <div className="relative w-24 h-24 rounded-xl border border-[#EAE6DF] bg-white overflow-hidden shadow-xs flex items-center justify-center">
                      {editProduct.image ? (
                        <img 
                          src={resolveImageUrl(editProduct.image)}
                          alt="Product preview" 
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = resolveImageUrl(DEFAULT_PRODUCT_IMAGE);
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-[#A0A69A]" />
                      )}
                      {isUploadingImage && (
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-2xs flex flex-col items-center justify-center text-white">
                          <Loader2 className="w-6 h-6 animate-spin text-white mb-1" />
                          <span className="text-[9px] uppercase tracking-wider font-semibold">Uploading</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions & File Input */}
                  <div className="sm:col-span-9 space-y-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageFileChange}
                      accept="image/*"
                      className="hidden"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingImage}
                        className="px-3.5 py-2 text-xs font-semibold bg-[#1C3F30] text-[#FBF9F5] hover:bg-[#142C22] rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs disabled:opacity-50"
                      >
                        {isUploadingImage ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Uploading to Cloudinary...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="w-3.5 h-3.5" />
                            <span>Upload Local Image to Cloudinary</span>
                          </>
                        )}
                      </button>

                      <span className="text-[11px] text-[#7A8074]">
                        PNG, JPG, or WebP up to 10MB
                      </span>
                    </div>

                    {uploadMessage && (
                      <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {uploadMessage}
                      </p>
                    )}

                    {uploadError && (
                      <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> {uploadError}
                      </p>
                    )}

                    {/* Direct Image URL input */}
                    <div className="pt-1">
                      <label className="block text-[10px] text-[#7A8074] uppercase tracking-wider mb-1">
                        Or Image URL / Cloudinary CDN Path
                      </label>
                      <input
                        type="text"
                        value={editProduct.image}
                        onChange={(e) => setEditProduct({ ...editProduct, image: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono"
                        placeholder="https://res.cloudinary.com/..."
                      />
                    </div>
                  </div>
                </div>

                {/* Himalayan Botanical Image Presets */}
                <div className="border-t border-[#EAE6DF] pt-2">
                  <span className="text-[10px] text-[#7A8074] uppercase tracking-wider block mb-1.5">
                    Or select from curated Himalayan botanical presets:
                  </span>
                  <div className="flex gap-2">
                    {[
                      { img: '/src/assets/images/product_shilajit_resin.jpg', name: 'Shilajit' },
                      { img: '/src/assets/images/product_mountain_honey.jpg', name: 'Cliff Honey' },
                      { img: '/src/assets/images/product_bee_pollen.jpg', name: 'Bee Pollen' },
                      { img: '/src/assets/images/product_honey_soap.jpg', name: 'Honey Soap' },
                      { img: '/src/assets/images/product_hibiscus_tea.jpg', name: 'Wild Tea' }
                    ].map((item, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setEditProduct({ ...editProduct, image: item.img });
                          setUploadMessage(null);
                        }}
                        className={`w-12 h-12 rounded-lg border overflow-hidden transition-all ${
                          editProduct.image === item.img ? 'ring-2 ring-[#1C3F30] border-transparent scale-105' : 'opacity-60 hover:opacity-100'
                        }`}
                        title={item.name}
                      >
                        <img 
                          src={resolveImageUrl(item.img)}
                          alt={item.name} 
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = resolveImageUrl(DEFAULT_PRODUCT_IMAGE);
                          }}
                          className="w-full h-full object-cover" 
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Description & Ritual */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Extended Ayurvedic Description
                  </label>
                  <textarea
                    rows={3}
                    value={editProduct.description}
                    onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#52574E] mb-1">
                    Suggested Daily Ritual &amp; Dosage
                  </label>
                  <input
                    type="text"
                    value={editProduct.ritual}
                    onChange={(e) => setEditProduct({ ...editProduct, ritual: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                    placeholder="e.g. Dissolve a rice-sized portion in warm spring water"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#52574E] mb-1">
                      Origin &amp; Terroir
                    </label>
                    <input
                      type="text"
                      value={editProduct.origin}
                      onChange={(e) => setEditProduct({ ...editProduct, origin: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#52574E] mb-1">
                      Harvest Altitude
                    </label>
                    <input
                      type="text"
                      value={editProduct.altitude || ''}
                      onChange={(e) => setEditProduct({ ...editProduct, altitude: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                      placeholder="e.g. 16,500 ft"
                    />
                  </div>
                </div>
              </div>

              {/* Status & Options */}
              <div className="flex items-center gap-6 p-4 bg-white rounded-xl border border-[#EAE6DF] text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editProduct.status === 'active'}
                    onChange={(e) => setEditProduct({ ...editProduct, status: e.target.checked ? 'active' : 'draft' })}
                    className="rounded text-[#1C3F30]"
                  />
                  <span>Active in Storefront</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editProduct.labTested}
                    onChange={(e) => setEditProduct({ ...editProduct, labTested: e.target.checked })}
                    className="rounded text-[#1C3F30]"
                  />
                  <span>Lab Certificate Verified</span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-[#EAE6DF]">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-medium text-[#52574E] hover:text-[#1C1E1B] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] rounded-lg transition-colors shadow-xs"
                >
                  Save Product to Database
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
