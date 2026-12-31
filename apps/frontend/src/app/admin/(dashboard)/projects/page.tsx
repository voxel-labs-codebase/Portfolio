'use client';
import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { Check, Cube, GithubLogo, FolderPlus, Image as ImageIcon, PencilSimple, Plus, Trash, UploadSimple, VideoCamera, X } from "@phosphor-icons/react";
import { Badge, Button, EmptyState, ErrorBanner, Field, IconButton, Modal, PageHeader, Panel, SkeletonRows, Toggle, fieldCls } from "../../../../components/admin/ui";

export default function AdminProjects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    metric: '',
    status: 'Active',
    videoUrl: '',
    githubUrl: '',
  });

  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      const response = await fetch(`/api/projects`);
      if (response.ok) setProjects(await response.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const openNewModal = () => {
    setEditingProject(null);
    setFormData({ title: '', category: '', description: '', metric: '', status: 'Active', videoUrl: '', githubUrl: '' });
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages([]);
    setIsModalOpen(true);
  };

  const openEditModal = (p: any) => {
    setEditingProject(p);
    setFormData({
      title: p.title,
      category: p.category,
      description: p.description,
      metric: p.metric || '',
      status: p.status,
      videoUrl: p.videoUrl || '',
      githubUrl: p.githubUrl || '',
    });
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages(p.images || []);
    setIsModalOpen(true);
  };

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setFormError(null);
    setImageFiles([]);
    setImagePreviews([]);
    setExistingImages([]);
  }, []);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newFiles = [...imageFiles, ...files];
    setImageFiles(newFiles);

    // Generate previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImagePreviews(prev => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (url: string) => {
    setExistingImages(prev => prev.filter(u => u !== url));
  };

  /**
   * Upload images via FormData to the backend and return their public URLs.
   */
  const uploadImages = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return [];

    const token = localStorage.getItem('accessToken');
    const formPayload = new FormData();
    imageFiles.forEach(file => formPayload.append('files', file));

    const res = await fetch('/api/upload/images', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formPayload,
    });
    
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(err.error || 'Failed to upload images');
    }

    const { urls } = await res.json();
    return urls as string[];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('accessToken');
    setUploading(true);
    setFormError(null);

    try {
      const uploadedUrls = await uploadImages();
      const allImages = [...existingImages, ...uploadedUrls];

      const url = editingProject
        ? `/api/projects/${editingProject.id}`
        : `/api/projects`;
      const method = editingProject ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...formData, images: allImages }),
      });

      if (res.ok) {
        closeModal();
        fetchProjects();
      } else {
        setFormError('Failed to save project.');
      }
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Failed to save project.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setError(null);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      if (res.ok) fetchProjects();
      else setError(`Failed to delete "${title}".`);
    } catch (err) {
      console.error(err);
      setError('Network error. Try again.');
    }
  };

  const handleToggleFeatured = async (id: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, isFeatured: !p.isFeatured } : p));
    try {
      await fetch(`/api/projects/${id}/featured`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
    } catch {
      setProjects(prev => prev.map(p => p.id === id ? { ...p, isFeatured: !p.isFeatured } : p));
    }
  };

  const statusTone = (s: string) => (s === 'Active' ? 'success' : s === 'Maintenance' ? 'warning' : 'neutral') as 'success' | 'warning' | 'neutral';
  const set = (key: keyof typeof formData) => (e: { target: { value: string } }) => setFormData({ ...formData, [key]: e.target.value });

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 py-8 md:py-10 flex flex-col gap-8">
      <PageHeader
        title="Projects"
        description="Add, update, or remove portfolio projects with images and videos."
        action={<Button icon={Plus} onClick={openNewModal}>New project</Button>}
      />

      <ErrorBanner message={error} />

      <Panel className="overflow-hidden">
        {loading ? (
          <SkeletonRows rows={4} />
        ) : projects.length === 0 ? (
          <EmptyState icon={FolderPlus} title="No projects yet" body="Create your first project and mark it featured to show it on the home page." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="text-fgMuted border-b border-line/[0.08]">
                  <th className="px-5 py-3.5 font-medium">Project</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Media</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Featured</th>
                  <th className="px-5 py-3.5 font-medium sr-only">Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p, i) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i, 10) * 0.03 }}
                    className="border-b border-line/[0.06] last:border-0 hover:bg-line/[0.03] transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-16 shrink-0 rounded-lg overflow-hidden bg-surface2 grid place-items-center">
                          {p.images?.[0] ? (
                            <img src={p.images[0]} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <Cube size={18} className="text-fgMuted/60" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-fg font-medium truncate max-w-[280px]">{p.title}</p>
                          <p className="text-fgMuted text-xs truncate max-w-[280px] mt-0.5">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-fgMuted font-mono text-xs">{p.category}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-xs text-fgMuted">
                        {p.images?.length > 0 && (
                          <span className="inline-flex items-center gap-1"><ImageIcon size={14} /> {p.images.length}</span>
                        )}
                        {p.videoUrl && (
                          <span className="inline-flex items-center gap-1 text-accentFg"><VideoCamera size={14} /> Video</span>
                        )}
                        {p.githubUrl && (
                          <span className="inline-flex items-center gap-1"><GithubLogo size={14} /> GitHub</span>
                        )}
                        {(!p.images || p.images.length === 0) && !p.videoUrl && <span>None</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4"><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
                    <td className="px-5 py-4">
                      <Toggle checked={!!p.isFeatured} onChange={() => handleToggleFeatured(p.id)} label={`Feature ${p.title} on the home page`} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton icon={PencilSimple} label={`Edit ${p.title}`} onClick={() => openEditModal(p)} />
                        <IconButton icon={Trash} label={`Delete ${p.title}`} tone="danger" onClick={() => handleDelete(p.id, p.title)} />
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal open={isModalOpen} onClose={closeModal} title={editingProject ? 'Edit project' : 'New project'} wide>
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <Field label="Project title" htmlFor="p-title">
            <input id="p-title" required type="text" value={formData.title} onChange={set('title')} placeholder="Autonomous Mobile Robot Platform" className={fieldCls} />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Field label="Category" htmlFor="p-category">
              <input id="p-category" required type="text" value={formData.category} onChange={set('category')} placeholder="Robotics" className={fieldCls} />
            </Field>
            <Field label="Status" htmlFor="p-status">
              <select id="p-status" value={formData.status} onChange={set('status')} className={fieldCls}>
                <option className="bg-surface">Active</option>
                <option className="bg-surface">Maintenance</option>
                <option className="bg-surface">Development</option>
              </select>
            </Field>
          </div>

          <Field label="Description" htmlFor="p-description">
            <textarea id="p-description" required rows={4} value={formData.description} onChange={set('description')} placeholder="The problem, the approach and the stack." className={`${fieldCls} resize-none`} />
          </Field>

          <Field label="Key metric" htmlFor="p-metric" help="Optional. Shown on the project card.">
            <input id="p-metric" type="text" value={formData.metric} onChange={set('metric')} placeholder="50 ms inference latency" className={fieldCls} />
          </Field>

          <div className="rounded-2xl border border-line/10 bg-ink/30 p-4 flex flex-col gap-4">
            <div>
              <p className="text-fg text-sm font-medium">Media</p>
              <p className="text-fgMuted text-xs mt-0.5">PNG, JPG, WEBP or GIF images and an optional video link.</p>
            </div>

            {(existingImages.length > 0 || imagePreviews.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {existingImages.map((url, idx) => (
                  <div key={url} className="relative h-20 w-20 rounded-xl overflow-hidden border border-line/10 group">
                    <img src={url} alt={`Project image ${idx + 1}`} className="h-full w-full object-cover" />
                    <button type="button" onClick={() => removeExistingImage(url)} aria-label="Remove image" className="absolute inset-0 grid place-items-center bg-ink/60 text-fg opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity">
                      <X size={18} />
                    </button>
                  </div>
                ))}
                {imagePreviews.map((preview, idx) => (
                  <div key={idx} className="relative h-20 w-20 rounded-xl overflow-hidden ring-2 ring-accent group">
                    <img src={preview} alt={`New image ${idx + 1}`} className="h-full w-full object-cover" />
                    <span className="absolute top-1 right-1 h-5 w-5 grid place-items-center rounded-full bg-accent text-onAccent"><Check size={12} weight="bold" /></span>
                    <button type="button" onClick={() => removeNewImage(idx)} aria-label="Remove new image" className="absolute inset-0 grid place-items-center bg-ink/60 text-fg opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity">
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 h-12 rounded-xl border border-dashed border-line/20 text-sm text-fgMuted hover:text-accentFg hover:border-accent/60 transition-colors"
            >
              <UploadSimple size={18} />
              {imagePreviews.length + existingImages.length > 0
                ? `Add more images (${imagePreviews.length + existingImages.length} total)`
                : 'Upload images'}
            </button>
            <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple className="hidden" onChange={handleImageSelect} />

            <Field label="Video URL" htmlFor="p-video" help="YouTube, Vimeo or a direct video link.">
              <div className="relative">
                <VideoCamera size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-accentFg" />
                <input id="p-video" type="url" value={formData.videoUrl} onChange={set('videoUrl')} placeholder="https://youtube.com/watch?v=..." className={`${fieldCls} pl-10`} />
              </div>
            </Field>

            <Field label="GitHub URL" htmlFor="p-github" help="Optional. The project name and image link here on the public site.">
              <div className="relative">
                <GithubLogo size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-fgMuted" />
                <input id="p-github" type="url" value={formData.githubUrl} onChange={set('githubUrl')} placeholder="https://github.com/owner/repo" className={`${fieldCls} pl-10`} />
              </div>
            </Field>
          </div>

          <ErrorBanner message={formError} />

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={closeModal}>Cancel</Button>
            <Button type="submit" disabled={uploading}>{uploading ? 'Saving...' : 'Save project'}</Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
