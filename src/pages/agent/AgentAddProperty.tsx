import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { propertyApi } from '@/api/propertyApi';
import { ApiClientError, getErrorMessage } from '@/api/client';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorState, LoadingState } from '@/components/common/States';
import { PinIcon } from '@/components/common/Icons';
import { useApi } from '@/hooks/useApi';
import { useToast } from '@/context/ToastContext';
import { NASHIK, propertyTypes, typeLabel } from '@/utils/format';
import type { PropertyFormValues, PropertyStatus, PropertyType } from '@/types';

type FormState = Record<'title' | 'description' | 'type' | 'location' | 'locality' | 'price' | 'bedrooms' | 'bathrooms' | 'area' | 'status' | 'image', string>;

const emptyForm: FormState = {
  title: '', description: '', type: 'house', location: '', locality: '', price: '',
  bedrooms: '', bathrooms: '', area: '', status: 'active', image: '',
};

const card = 'bg-white rounded-xl border border-slate-100 shadow-sm p-6';

export default function AgentAddProperty() {
  const navigate = useNavigate();
  const toast = useToast();
  const { id } = useParams();
  const editing = !!id;

  const existing = useApi(() => (id ? propertyApi.get(id) : Promise.resolve(null)), [id]);
  const meta = useApi(() => propertyApi.meta());
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const p = existing.data?.property;
    if (!p) return;
    setForm({
      // Older records with an unsupported type start with no type selected, so the owner must choose House or Apartment.
      title: p.title, description: p.description, type: propertyTypes.includes(p.type) ? p.type : '', location: p.location, locality: p.locality ?? '',
      price: String(p.price), bedrooms: String(p.bedrooms), bathrooms: String(p.bathrooms), area: String(p.area),
      status: p.status, image: p.image ?? '',
    });
  }, [existing.data]);

  const setField = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.title.trim().length < 3) e.title = 'Title is required (min 3 characters)';
    if (form.description.trim().length < 20) e.description = 'Description must be at least 20 characters';
    if (form.location.trim().length < 3) e.location = 'Location is required';
    if (!form.type) e.type = 'Choose House or Apartment';
    if (!form.locality) e.locality = 'Choose a locality in Nashik';
    if (!form.price || isNaN(+form.price) || +form.price <= 0) e.price = 'Valid price required';
    if (!form.area || isNaN(+form.area) || +form.area <= 0) e.area = 'Valid area required';
    if (form.bedrooms && (isNaN(+form.bedrooms) || +form.bedrooms < 0)) e.bedrooms = 'Must be 0 or more';
    if (form.bathrooms && (isNaN(+form.bathrooms) || +form.bathrooms < 0)) e.bathrooms = 'Must be 0 or more';
    if (form.image && !/^https?:\/\//i.test(form.image.trim())) e.image = 'Enter a valid image URL (https://…)';
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const payload: PropertyFormValues = {
      title: form.title.trim(),
      description: form.description.trim(),
      type: form.type as PropertyType,
      location: form.location.trim(),
      locality: form.locality,
      city: 'Nashik',
      price: Number(form.price),
      bedrooms: Number(form.bedrooms || 0),
      bathrooms: Number(form.bathrooms || 0),
      area: Number(form.area),
      status: form.status as PropertyStatus,
      image: form.image.trim(),
    };

    setSubmitting(true);
    try {
      if (id) await propertyApi.update(id, payload);
      else await propertyApi.create(payload);
      toast.success(id ? 'Property updated.' : 'Property submitted for approval.');
      navigate('/agent/properties');
    } catch (err) {
      if (err instanceof ApiClientError && err.errors.length) setErrors(err.fieldErrors());
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (editing && existing.loading && !existing.data) {
    return <DashboardLayout variant="agent" maxWidth="max-w-3xl"><LoadingState message="Loading property…" /></DashboardLayout>;
  }
  if (editing && existing.error) {
    return <DashboardLayout variant="agent" maxWidth="max-w-3xl"><ErrorState message={existing.error} onRetry={existing.reload} /></DashboardLayout>;
  }

  return (
    <DashboardLayout variant="agent" maxWidth="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy font-display">{editing ? 'Edit Property' : 'Add New Property'}</h1>
        <p className="text-sm text-slate-500 mt-1">{editing ? 'Update your listing details. Changing key details sends the listing back for approval.' : 'Fill in the details to submit a new listing for approval.'}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className={card}>
          <h2 className="font-semibold text-navy font-display text-sm mb-5">Basic Information</h2>
          <div className="flex flex-col gap-4">
            <Input label="Property Title" placeholder="e.g. 3 BHK apartment near College Road" value={form.title} onChange={(e) => setField('title', e.target.value)} error={errors.title} />
            <Textarea label="Description" placeholder="Describe the property in detail..." value={form.description} onChange={(e) => setField('description', e.target.value)} error={errors.description} rows={4} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Property Type" value={form.type} onChange={(e) => setField('type', e.target.value)} error={errors.type}>
                {!form.type && <option value="">Select type</option>}
                {propertyTypes.map((t) => <option key={t} value={t}>{typeLabel(t)}</option>)}
              </Select>
              <Select label="Availability" disabled={form.status === 'sold'} value={form.status} onChange={(e) => setField('status', e.target.value)}>
                <option value="active">Available</option>
                <option value="pending">Pending (temporarily unavailable)</option>
                {form.status === 'rented' && <option value="rented">Rented</option>}
                {form.status === 'sold' && <option value="sold">Sold (recorded by admin)</option>}
              </Select>
            </div>
          </div>
        </div>

        <div className={card}>
          <h2 className="font-semibold text-navy font-display text-sm mb-5">Location & Pricing</h2>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <Input label="Address / Landmark" placeholder="e.g. Flat 4, Sai Residency, near Big Bazaar" value={form.location} onChange={(e) => setField('location', e.target.value)} error={errors.location} icon={<PinIcon size={14} />} />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">City</label>
                <div className="border border-slate-200 bg-slate-50 rounded-lg px-3 py-2.5 text-sm text-slate-600">{NASHIK}</div>
              </div>
            </div>
            <Select label="Locality in Nashik" value={form.locality} onChange={(e) => setField('locality', e.target.value)} error={errors.locality}>
              <option value="">Select locality</option>
              {(meta.data?.localities ?? []).map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
            <Input label="Price (₹)" type="number" min="1" placeholder="e.g. 4500000" value={form.price} onChange={(e) => setField('price', e.target.value)} error={errors.price} />
            <Input label="Image URL (optional)" type="url" placeholder="https://…" value={form.image} onChange={(e) => setField('image', e.target.value)} error={errors.image} />
          </div>
        </div>

        <div className={card}>
          <h2 className="font-semibold text-navy font-display text-sm mb-5">Property Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Bedrooms" type="number" placeholder="3" value={form.bedrooms} onChange={(e) => setField('bedrooms', e.target.value)} error={errors.bedrooms} min="0" />
            <Input label="Bathrooms" type="number" placeholder="2" value={form.bathrooms} onChange={(e) => setField('bathrooms', e.target.value)} error={errors.bathrooms} min="0" />
            <Input label="Area (sq ft)" type="number" placeholder="1200" value={form.area} onChange={(e) => setField('area', e.target.value)} error={errors.area} min="1" />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => navigate('/agent/properties')} disabled={submitting}>Cancel</Button>
          <Button type="submit" variant="orange" size="lg" loading={submitting}>{editing ? 'Save Changes' : 'Submit for Approval'}</Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
