import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Upload, X } from 'lucide-react';
import api from '../lib/api';
import { Button, Input, Select } from '../components/ui';
import { titleize } from '../lib/utils';

const CATEGORIES = ['tops','bottoms','dresses','outerwear','footwear','accessories','bags','activewear','other'];
const CONDITIONS = ['new-with-tags','like-new','gently-used','used','worn'];
const GENDERS = ['men','women','unisex','kids'];

export default function ListingFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const nav = useNavigate();
  const [files, setFiles] = useState([]); // newly selected
  const [previews, setPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { gender: 'unisex', condition: 'gently-used', category: 'tops' },
  });

  useEffect(() => {
    if (editing) {
      api.get(`/listings/${id}`).then((r) => {
        const l = r.data.listing;
        reset({
          title: l.title, brand: l.brand, category: l.category, gender: l.gender,
          size: l.size, condition: l.condition, color: l.color, material: l.material,
          description: l.description, tags: l.tags?.join(', '), swapValue: l.swapValue,
          city: l.location?.city, country: l.location?.country,
        });
        setExistingImages(l.images || []);
      });
    }
  }, [id, editing, reset]);

  const onFileChange = (e) => {
    const list = Array.from(e.target.files || []).slice(0, 6 - files.length - existingImages.length);
    setFiles((prev) => [...prev, ...list]);
    setPreviews((prev) => [...prev, ...list.map((f) => URL.createObjectURL(f))]);
  };

  const removeNew = (i) => {
    setFiles((arr) => arr.filter((_, idx) => idx !== i));
    setPreviews((arr) => arr.filter((_, idx) => idx !== i));
  };

  const onSubmit = async (v) => {
    if (!editing && files.length === 0) return toast.error('Upload at least one photo');
    setLoading(true);
    const form = new FormData();
    Object.entries(v).forEach(([k, val]) => val !== undefined && val !== '' && form.append(k, val));
    files.forEach((f) => form.append('images', f));
    try {
      const url = editing ? `/listings/${id}` : '/listings';
      const method = editing ? 'patch' : 'post';
      const { data } = await api[method](url, form, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success(editing ? 'Listing updated' : 'Listing published');
      nav(`/listings/${data.listing._id}`);
    } finally { setLoading(false); }
  };

  return (
    <div className="container-page py-8 max-w-3xl">
      <h1 className="font-display text-3xl font-extrabold">{editing ? 'Edit listing' : 'List a new item'}</h1>
      <p className="text-sm text-neutral-500 mt-1">Share something you no longer wear — give it a second life.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
        <section className="card p-6">
          <h2 className="font-semibold mb-4">Photos</h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {existingImages.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
            {previews.map((p, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                <img src={p} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeNew(i)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {existingImages.length + previews.length < 6 && (
              <label className="aspect-square rounded-xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 grid place-content-center cursor-pointer hover:border-sage-500 transition">
                <Upload className="w-5 h-5 mx-auto text-neutral-400" />
                <span className="text-xs text-neutral-500 mt-1">Upload</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={onFileChange} />
              </label>
            )}
          </div>
          <p className="text-xs text-neutral-500 mt-3">Up to 6 images · JPG, PNG, WEBP · 5MB each</p>
        </section>

        <section className="card p-6 space-y-4">
          <h2 className="font-semibold">Details</h2>
          <div>
            <label className="label">Title *</label>
            <Input required {...register('title')} placeholder="Vintage Levi's denim jacket" />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Category *</label>
              <Select {...register('category')}>{CATEGORIES.map((c) => <option key={c} value={c}>{titleize(c)}</option>)}</Select>
            </div>
            <div>
              <label className="label">Gender</label>
              <Select {...register('gender')}>{GENDERS.map((g) => <option key={g} value={g}>{titleize(g)}</option>)}</Select>
            </div>
            <div>
              <label className="label">Condition *</label>
              <Select {...register('condition')}>{CONDITIONS.map((c) => <option key={c} value={c}>{titleize(c)}</option>)}</Select>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="label">Brand</label><Input {...register('brand')} /></div>
            <div><label className="label">Size *</label><Input required {...register('size')} placeholder="M, 10, 32x32" /></div>
            <div><label className="label">Color</label><Input {...register('color')} /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Material</label><Input {...register('material')} placeholder="Cotton, linen…" /></div>
            <div><label className="label">Estimated swap value (₹ INR)</label><Input type="number" min="0" {...register('swapValue')} /></div>
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input min-h-[120px]" {...register('description')} placeholder="Story, fit, flaws…" />
          </div>
          <div>
            <label className="label">Tags (comma separated)</label>
            <Input {...register('tags')} placeholder="vintage, denim, streetwear" />
          </div>
        </section>

        <section className="card p-6 space-y-4">
          <h2 className="font-semibold">Location</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">City</label><Input {...register('city')} /></div>
            <div><label className="label">Country</label><Input {...register('country')} /></div>
          </div>
        </section>

        <div className="flex justify-end gap-2">
          <Button variant="outline" type="button" onClick={() => nav(-1)}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving…' : editing ? 'Update listing' : 'Publish listing'}</Button>
        </div>
      </form>
    </div>
  );
}
