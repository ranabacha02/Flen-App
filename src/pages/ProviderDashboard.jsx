import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft, Save, Plus, X, Upload, Trash2, Eye, Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { categoryLabels } from '@/components/home/CategoryCard';

export default function ProviderDashboard() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [provider, setProvider] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    location: '',
    latitude: '',
    longitude: '',
    price_range: '',
    phone: '',
    instagram: '',
    cover_image: '',
    portfolio_images: [],
    services_offered: [],
    opening_hours: {},
    });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      if (userData.provider_id) {
        const providers = await base44.entities.ServiceProvider.filter({ id: userData.provider_id });
        const providerData = providers[0];
        setProvider(providerData);
        setFormData({
          name: providerData.name || '',
          category: providerData.category || '',
          description: providerData.description || '',
          location: providerData.location || '',
          latitude: providerData.latitude || '',
          longitude: providerData.longitude || '',
          price_range: providerData.price_range || '',
          phone: providerData.phone || '',
          instagram: providerData.instagram || '',
          cover_image: providerData.cover_image || '',
          portfolio_images: providerData.portfolio_images || [],
          services_offered: providerData.services_offered || [],
          opening_hours: providerData.opening_hours || {},
          });
      }
    } catch (e) {
      toast.error('Failed to load provider data');
    }
    setLoading(false);
  };

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      if (provider) {
        return await base44.entities.ServiceProvider.update(provider.id, data);
      } else {
        const newProvider = await base44.entities.ServiceProvider.create(data);
        await base44.auth.updateMe({ provider_id: newProvider.id, user_type: 'provider' });
        return newProvider;
      }
    },
    onSuccess: () => {
      toast.success('Profile updated successfully');
      loadData();
    },
    onError: () => {
      toast.error('Failed to update profile');
    },
  });

  const handleImageUpload = async (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      if (type === 'cover') {
        setFormData({ ...formData, cover_image: file_url });
      } else {
        setFormData({ 
          ...formData, 
          portfolio_images: [...formData.portfolio_images, file_url] 
        });
      }
      toast.success('Image uploaded');
    } catch (e) {
      toast.error('Failed to upload image');
    }
    setUploading(false);
  };

  const removePortfolioImage = (index) => {
    setFormData({
      ...formData,
      portfolio_images: formData.portfolio_images.filter((_, i) => i !== index),
    });
  };

  const addService = () => {
    setFormData({
      ...formData,
      services_offered: [
        ...formData.services_offered,
        { name: '', price: 0, duration: '' },
      ],
    });
  };

  const updateService = (index, field, value) => {
    const updated = [...formData.services_offered];
    updated[index][field] = value;
    setFormData({ ...formData, services_offered: updated });
  };

  const removeService = (index) => {
    setFormData({
      ...formData,
      services_offered: formData.services_offered.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.category || !formData.location) {
      toast.error('Please fill in all required fields');
      return;
    }
    updateMutation.mutate(formData);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-stone-500">Loading...</div>
      </div>
    );
  }

  // Check provider status
  const providerStatus = user?.provider_status;
  
  if (providerStatus === 'pending') {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Briefcase className="w-10 h-10 text-amber-600 dark:text-amber-400" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-3">Application Pending</h2>
          <p className="text-stone-600 dark:text-stone-400 mb-6">
            Your provider application is under review. You'll be notified once an admin approves your account.
          </p>
          <Link to={createPageUrl('Home')}>
            <Button variant="outline" className="rounded-xl">
              Back to Home
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (providerStatus === 'rejected') {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <X className="w-10 h-10 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-3">Application Rejected</h2>
          <p className="text-stone-600 dark:text-stone-400 mb-6">
            Unfortunately, your provider application was not approved. Please contact support for more information.
          </p>
          <Link to={createPageUrl('Home')}>
            <Button variant="outline" className="rounded-xl">
              Back to Home
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] pb-24 transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to={createPageUrl('Profile')}
              className="w-9 h-9 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5 text-stone-700 dark:text-stone-300" />
            </Link>
            <h1 className="text-xl font-bold text-[#1a1a1a] dark:text-white">
              {provider ? 'Edit Provider Profile' : 'Create Provider Profile'}
            </h1>
          </div>
          {provider && (
            <Link
              to={createPageUrl('ProviderProfile') + `?id=${provider.id}`}
              className="flex items-center gap-2 text-sm text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white"
            >
              <Eye className="w-4 h-4" />
              Preview
            </Link>
          )}
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Basic Information */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 space-y-5 border border-stone-200 dark:border-stone-800">
          <h2 className="text-lg font-semibold text-[#1a1a1a] dark:text-white">Basic Information</h2>
          
          <div className="space-y-2">
            <Label>Business Name *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Your business name"
              className="rounded-xl py-6"
            />
          </div>

          <div className="space-y-2">
            <Label>Category *</Label>
            <Select value={formData.category} onValueChange={(val) => setFormData({ ...formData, category: val })}>
              <SelectTrigger className="rounded-xl py-6">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Tell clients about your services..."
              className="rounded-xl min-h-32"
            />
          </div>

          <div className="space-y-2">
            <Label>Location *</Label>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="City, Country"
              className="rounded-xl py-6"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Latitude</Label>
              <Input
                type="number"
                step="any"
                value={formData.latitude}
                onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) || '' })}
                placeholder="36.8065"
                className="rounded-xl py-6"
              />
            </div>
            <div className="space-y-2">
              <Label>Longitude</Label>
              <Input
                type="number"
                step="any"
                value={formData.longitude}
                onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) || '' })}
                placeholder="10.1815"
                className="rounded-xl py-6"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price Range</Label>
              <Select value={formData.price_range} onValueChange={(val) => setFormData({ ...formData, price_range: val })}>
                <SelectTrigger className="rounded-xl py-6">
                  <SelectValue placeholder="Select range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="$">$ - Budget</SelectItem>
                  <SelectItem value="$$">$$ - Moderate</SelectItem>
                  <SelectItem value="$$$">$$$ - Premium</SelectItem>
                  <SelectItem value="$$$$">$$$$ - Luxury</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+216 XX XXX XXX"
                className="rounded-xl py-6"
              />
            </div>

            <div className="space-y-2">
              <Label>Instagram Handle</Label>
              <Input
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                placeholder="@yourbusiness"
                className="rounded-xl py-6"
              />
            </div>
          </div>
        </div>

        {/* Cover Image */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 space-y-4 border border-stone-200 dark:border-stone-800">
          <h2 className="text-lg font-semibold text-[#1a1a1a] dark:text-white">Cover Image</h2>
          
          {formData.cover_image ? (
            <div className="relative aspect-video rounded-xl overflow-hidden">
              <img src={formData.cover_image} alt="Cover" className="w-full h-full object-cover" />
              <button
                onClick={() => setFormData({ ...formData, cover_image: '' })}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-stone-400 transition-colors">
              <Upload className="w-8 h-8 text-stone-400 mb-2" />
              <span className="text-sm text-stone-600 dark:text-stone-400">Click to upload cover image</span>
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'cover')} className="hidden" />
            </label>
          )}
        </div>

        {/* Portfolio */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 space-y-4 border border-stone-200 dark:border-stone-800">
          <h2 className="text-lg font-semibold text-[#1a1a1a] dark:text-white">Portfolio Gallery</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {formData.portfolio_images.map((img, index) => (
              <div key={index} className="relative aspect-square rounded-xl overflow-hidden">
                <img src={img} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => removePortfolioImage(index)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            
            <label className="aspect-square border-2 border-dashed border-stone-300 dark:border-stone-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-stone-400 transition-colors">
              <Upload className="w-6 h-6 text-stone-400 mb-1" />
              <span className="text-xs text-stone-600 dark:text-stone-400">Add Image</span>
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'portfolio')} className="hidden" disabled={uploading} />
            </label>
          </div>
        </div>

        {/* Opening Hours */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 space-y-4 border border-stone-200 dark:border-stone-800">
          <h2 className="text-lg font-semibold text-[#1a1a1a] dark:text-white">Opening Hours</h2>

          <div className="space-y-3">
            {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
              <div key={day} className="grid grid-cols-3 gap-3 items-center">
                <Label className="capitalize">{day}</Label>
                <Input
                  placeholder="e.g., 9:00 AM - 5:00 PM or Closed"
                  value={formData.opening_hours[day] || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    opening_hours: { ...formData.opening_hours, [day]: e.target.value }
                  })}
                  className="col-span-2 rounded-xl py-6"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Services */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 space-y-4 border border-stone-200 dark:border-stone-800">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#1a1a1a] dark:text-white">Services Offered</h2>
            <Button onClick={addService} variant="outline" size="sm" className="rounded-xl">
              <Plus className="w-4 h-4 mr-2" />
              Add Service
            </Button>
          </div>

          <div className="space-y-3">
            {formData.services_offered.map((service, index) => (
              <div key={index} className="flex gap-3 items-start p-4 bg-stone-50 dark:bg-stone-800 rounded-xl">
                <div className="flex-1 grid grid-cols-3 gap-3">
                  <Input
                    placeholder="Service name"
                    value={service.name}
                    onChange={(e) => updateService(index, 'name', e.target.value)}
                    className="rounded-lg"
                  />
                  <Input
                    type="number"
                    placeholder="Price"
                    value={service.price}
                    onChange={(e) => updateService(index, 'price', parseFloat(e.target.value) || 0)}
                    className="rounded-lg"
                  />
                  <Input
                    placeholder="Duration"
                    value={service.duration}
                    onChange={(e) => updateService(index, 'duration', e.target.value)}
                    className="rounded-lg"
                  />
                </div>
                <button
                  onClick={() => removeService(index)}
                  className="w-9 h-9 rounded-lg bg-red-100 dark:bg-red-900/20 text-red-600 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {formData.services_offered.length === 0 && (
              <p className="text-center text-sm text-stone-500 dark:text-stone-400 py-8">
                No services added yet
              </p>
            )}
          </div>
        </div>

        {/* Save Button */}
        <Button
          onClick={handleSubmit}
          disabled={updateMutation.isPending || uploading}
          className="w-full py-7 rounded-2xl bg-rose-500 hover:bg-rose-600 text-base font-semibold"
        >
          <Save className="w-5 h-5 mr-2" />
          {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}