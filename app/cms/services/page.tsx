"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { pushFlash } from "@/src/lib/redux/slices/notificationsSlice";
import {
  useGetServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  type Service,
  type DemoResult,
} from "@/src/lib/services/rtk/servicesApi";
import { useGetMediaQuery } from "@/src/lib/services/rtk/mediaApi";
import {
  SERVICE_TYPES,
  SERVICE_CATEGORIES,
  MAX_DEMO_RESULTS,
} from "@/src/lib/services/service-constants";
import Card from "@/components/ui/Card";
import ImageUploadField from "@/components/cms/ImageUploadField";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

function parseKeywords(value: string): string[] {
  const seen = new Set<string>();
  const keywords: string[] = [];
  for (const raw of value.split(/[,;\n]/)) {
    const keyword = raw.trim();
    if (!keyword) continue;
    const normalized = keyword.toLowerCase();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    keywords.push(keyword);
  }
  return keywords;
}

interface DemoResultForm {
  media: string;
  url: string;
  altText: string;
  description: string;
}

export default function CmsServicesPage() {
  const { data: services = [], isLoading } = useGetServicesQuery({ scope: "admin" });
  const { data: media = [] } = useGetMediaQuery();
  const [createService] = useCreateServiceMutation();
  const [updateService] = useUpdateServiceMutation();
  const [deleteService] = useDeleteServiceMutation();

  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    slug: "",
    type: "",
    category: "",
    description: "",
    overview: "",
    keywords: "",
    image: "",
    imagePreview: null as string | null,
    keyFeatures: [""],
    demoResult: [{ media: "", url: "", altText: "", description: "" }] as DemoResultForm[],
    frequentlyAskedQuestions: [{ question: "", answer: "" }],
    status: "draft",
  });
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const dispatch = useAppDispatch();

  const existingMediaMap = useMemo(() => {
    const map = new Map<string, { _id: string; url: string }>();
    for (const m of media) {
      map.set(String(m._id), { _id: String(m._id), url: String(m.url) });
    }
    return map;
  }, [media]);

  useEffect(() => {
    if (isEditing) return;
    if (titleInputRef.current) titleInputRef.current.focus();
  }, [isEditing]);

  function autoSlugFromTitle(title: string) {
    if (!slugManuallyEdited) {
      setForm((prev) => ({ ...prev, slug: slugify(title) }));
    }
  }

  function addKeyFeature() {
    setForm((prev) => ({ ...prev, keyFeatures: [...prev.keyFeatures, ""] }));
  }

  function removeKeyFeature(index: number) {
    if (form.keyFeatures.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      keyFeatures: prev.keyFeatures.filter((_, i) => i !== index),
    }));
  }

  function updateKeyFeature(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      keyFeatures: prev.keyFeatures.map((f, i) => (i === index ? value : f)),
    }));
  }

  function addFaq() {
    setForm((prev) => ({
      ...prev,
      frequentlyAskedQuestions: [...prev.frequentlyAskedQuestions, { question: "", answer: "" }],
    }));
  }

  function removeFaq(index: number) {
    if (form.frequentlyAskedQuestions.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      frequentlyAskedQuestions: prev.frequentlyAskedQuestions.filter((_, i) => i !== index),
    }));
  }

  function updateFaqQuestion(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      frequentlyAskedQuestions: prev.frequentlyAskedQuestions.map((f, i) =>
        i === index ? { ...f, question: value } : f,
      ),
    }));
  }

  function updateFaqAnswer(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      frequentlyAskedQuestions: prev.frequentlyAskedQuestions.map((f, i) =>
        i === index ? { ...f, answer: value } : f,
      ),
    }));
  }

  function addDemoResult() {
    if (form.demoResult.length >= MAX_DEMO_RESULTS) return;
    setForm((prev) => ({
      ...prev,
      demoResult: [
        ...prev.demoResult,
        { media: "", url: "", altText: "", description: "" },
      ],
    }));
  }

  function removeDemoResult(index: number) {
    if (form.demoResult.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      demoResult: prev.demoResult.filter((_, i) => i !== index),
    }));
  }

  function updateDemoResultMedia(index: number, mediaId: string, url: string, altText: string) {
    setForm((prev) => ({
      ...prev,
      demoResult: prev.demoResult.map((item, i) =>
        i === index ? { ...item, media: mediaId, url, altText } : item,
      ),
    }));
  }

  function updateDemoResultDescription(index: number, value: string) {
    setForm((prev) => ({
      ...prev,
      demoResult: prev.demoResult.map((item, i) =>
        i === index ? { ...item, description: value } : item,
      ),
    }));
  }

  function handleDemoResultExistingMedia(index: number, value: string) {
    if (!value) {
      setForm((prev) => ({
        ...prev,
        demoResult: prev.demoResult.map((item, i) =>
          i === index ? { ...item, media: "", url: "", altText: "" } : item,
        ),
      }));
      return;
    }
    const mediaItem = existingMediaMap.get(value);
    if (mediaItem) {
      updateDemoResultMedia(index, mediaItem._id, mediaItem.url, "");
    }
  }

  function handleDemoResultUpload(index: number, mediaId: string, url: string) {
    updateDemoResultMedia(index, mediaId, url, "");
  }

  function handleDemoResultRemoveMedia(index: number) {
    setForm((prev) => ({
      ...prev,
      demoResult: prev.demoResult.map((item, i) =>
        i === index ? { ...item, media: "", url: "", altText: "" } : item,
      ),
    }));
  }

  function handleImageChange(mediaId: string, url: string) {
    setForm((prev) => ({ ...prev, image: mediaId, imagePreview: url }));
  }

  function handleExistingMediaChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value;
    if (!value) {
      setForm((prev) => ({ ...prev, image: "", imagePreview: null }));
      return;
    }
    const mediaItem = existingMediaMap.get(value);
    if (mediaItem) {
      setForm((prev) => ({ ...prev, image: mediaItem._id, imagePreview: mediaItem.url }));
    }
  }

  function removeImage() {
    setForm((prev) => ({ ...prev, image: "", imagePreview: null }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const keywords = parseKeywords(form.keywords);
      if (keywords.length < 1 || keywords.length > 20) {
        throw new Error("Provide between 1 and 20 keywords");
      }

      const keyFeatures = form.keyFeatures
        .map((f) => f.trim())
        .filter((f) => f.length > 0);
      if (keyFeatures.length < 1 || keyFeatures.length > 30) {
        throw new Error("Provide between 1 and 30 key features");
      }

      const demoResult: DemoResult[] = form.demoResult
        .map((item) => ({
          id: "",
          media: item.media.trim(),
          description: item.description.trim(),
        }))
        .filter((item) => item.media.length > 0 && item.description.length > 0);
      if (demoResult.length < 1 || demoResult.length > MAX_DEMO_RESULTS) {
        throw new Error(`Provide between 1 and ${MAX_DEMO_RESULTS} demo results`);
      }

      const faqs = form.frequentlyAskedQuestions.filter(
        (f) => f.question.trim().length > 0 || f.answer.trim().length > 0,
      );
      if (faqs.length > 20) {
        throw new Error("Cannot exceed 20 frequently asked questions");
      }
      for (const f of faqs) {
        if (f.question.trim().length < 1 || f.question.trim().length > 300) {
          throw new Error("Each question must be 1-300 characters");
        }
        if (f.answer.trim().length < 1 || f.answer.trim().length > 4000) {
          throw new Error("Each answer must be 1-4000 characters");
        }
      }

      const slug = slugify(form.slug || form.title);
      if (!slug) {
        throw new Error("Unable to generate a valid slug from the title");
      }

      const payload = {
        title: form.title.trim(),
        slug,
        type: form.type.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        overview: form.overview.trim(),
        keywords,
        image: form.image || undefined,
        keyFeatures,
        demoResult,
        frequentlyAskedQuestions: faqs.map((f) => ({
          question: f.question.trim(),
          answer: f.answer.trim(),
        })),
        status: form.status,
      };

      if (isEditing) {
        await updateService({ id: isEditing, data: payload }).unwrap();
        setIsEditing(null);
        dispatch(pushFlash({ message: "Service updated", type: "success" }));
      } else {
        await createService(payload).unwrap();
        dispatch(pushFlash({ message: "Service created", type: "success" }));
      }
      setForm({
        title: "",
        slug: "",
        type: "",
        category: "",
        description: "",
        overview: "",
        keywords: "",
        image: "",
        imagePreview: null,
        keyFeatures: [""],
        demoResult: [{ media: "", url: "", altText: "", description: "" }],
        frequentlyAskedQuestions: [{ question: "", answer: "" }],
        status: "draft",
      });
      setSlugManuallyEdited(false);
      if (titleInputRef.current) titleInputRef.current.focus();
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: { message?: string } } };
      const serverMessage = apiErr?.data?.error?.message;
      if (serverMessage) {
        dispatch(pushFlash({ message: serverMessage, type: "error" }));
      }
      // Field-level validation errors stay inline and are not converted to toasts.
    }
  }

  function handleEdit(service: Service) {
    setIsEditing(String(service._id));
    setSlugManuallyEdited(false);
    const imageId =
      service.image && typeof service.image === "object" ? service.image.id : service.image;
    const mediaItem =
      imageId && existingMediaMap.has(imageId)
        ? existingMediaMap.get(imageId)
        : null;
    setForm({
      title: service.title || "",
      slug: service.slug || "",
      type: service.type || "",
      category: service.category || "",
      description: service.description || "",
      overview: service.overview || "",
      keywords: Array.isArray(service.keywords) ? service.keywords.join(", ") : "",
      image: service.image
        ? typeof service.image === "string"
          ? service.image
          : service.image.id
        : "",
      imagePreview: mediaItem ? mediaItem.url : null,
      keyFeatures: Array.isArray(service.keyFeatures) && service.keyFeatures.length > 0
        ? service.keyFeatures
        : [""],
      demoResult: Array.isArray(service.demoResult) && service.demoResult.length > 0
        ? service.demoResult.map((item) => ({
            media:
              item.media && typeof item.media === "object" ? item.media.id : (item.media || ""),
            url:
              item.media && typeof item.media === "object" ? item.media.url : "",
            altText:
              item.media && typeof item.media === "object"
                ? item.media.altText ?? ""
                : "",
            description: item.description || "",
          }))
        : [{ media: "", url: "", altText: "", description: "" }],
      frequentlyAskedQuestions:
        Array.isArray(service.frequentlyAskedQuestions) &&
        service.frequentlyAskedQuestions.length > 0
          ? service.frequentlyAskedQuestions
          : [{ question: "", answer: "" }],
      status: service.status || "draft",
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Soft-delete this service?")) return;
    try {
      await deleteService(id).unwrap();
    } catch (err: unknown) {
      const apiErr = err as { data?: { error?: { message?: string } } };
      const serverMessage = apiErr?.data?.error?.message || "Failed";
      dispatch(pushFlash({ message: serverMessage, type: "error" }));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-[#10243A]">Services Management</h1>

      <Card className="p-5">
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">
          {isEditing ? "Edit Service" : "Add Service"}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Title <span className="text-red-500">*</span></label>
            <input
              ref={titleInputRef}
              type="text"
              required
              value={form.title}
              onChange={(e) => {
                const value = e.target.value;
                setForm((prev) => ({ ...prev, title: value }));
                autoSlugFromTitle(value);
              }}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Slug <span className="text-red-500">*</span></label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setForm((prev) => ({ ...prev, slug: e.target.value }));
                }}
                className="flex-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
              />
              <span className="text-xs text-gray-500">
                Auto-suggested from title until manually edited
              </span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Type <span className="text-red-500">*</span></label>
            <select
              required
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            >
              <option value="">Select a type</option>
              {SERVICE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Category <span className="text-red-500">*</span></label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            >
              <option value="">Select a category</option>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Description <span className="text-red-500">*</span></label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Overview <span className="text-red-500">*</span></label>
            <textarea
              rows={4}
              required
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Keywords <span className="text-red-500">*</span></label>
            <p className="text-xs text-gray-400 mb-1">
              Separate keywords with commas or new lines.
            </p>
            <textarea
              rows={2}
              required
              value={form.keywords}
              onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Image <span className="text-red-500">*</span></label>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">Select existing media</label>
              <select
                value={form.image}
                onChange={handleExistingMediaChange}
                className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
              >
                <option value="">None</option>
                {media.map((m) => (
                  <option key={String(m._id)} value={String(m._id)}>
                    {String(m.originalName)}
                  </option>
                ))}
              </select>
              <ImageUploadField
                label="Or upload a new image"
                value={form.image || undefined}
                previewUrl={form.imagePreview ?? undefined}
                onChange={handleImageChange}
                helperText="JPEG, PNG, or WebP. Uploaded via the media library."
              />
              {form.image && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="text-xs text-red-600 hover:underline"
                >
                  Remove image
                </button>
              )}
            </div>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">Key Features <span className="text-red-500">*</span></label>
              <button
                type="button"
                onClick={addKeyFeature}
                className="text-sm text-[#0E7C7B] hover:underline"
              >
                + Add Key Feature
              </button>
            </div>
            {form.keyFeatures.length === 0 && (
              <p className="text-sm text-gray-500 italic">No key features added yet.</p>
            )}
            <div className="space-y-2">
              {form.keyFeatures.map((feature, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-2 items-start p-2 border rounded-lg bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      required
                      value={feature}
                      onChange={(e) => updateKeyFeature(index, e.target.value)}
                      placeholder="Key feature"
                      className="block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeKeyFeature(index)}
                    disabled={form.keyFeatures.length <= 1}
                    className="text-xs text-red-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">Demo Results <span className="text-red-500">*</span></label>
              <button
                type="button"
                onClick={addDemoResult}
                disabled={form.demoResult.length >= MAX_DEMO_RESULTS}
                className="text-sm text-[#0E7C7B] hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                + Add Demo Result
              </button>
            </div>
            <p className="text-xs text-gray-400 mb-3">
              Upload or select a photo from the media library and add a short description
              (max 500 characters). {form.demoResult.length}/{MAX_DEMO_RESULTS} demo results.
            </p>
            {form.demoResult.length === 0 && (
              <p className="text-sm text-gray-500 italic">No demo results added yet.</p>
            )}
            <div className="space-y-3">
              {form.demoResult.map((item, index) => (
                <div
                  key={index}
                  className="p-3 border rounded-lg bg-gray-50 flex flex-col sm:flex-row gap-4 items-start"
                >
                  <div className="flex-1 min-w-0 flex flex-col sm:flex-row gap-2 items-start">
                    <div className="flex flex-col gap-2 w-full sm:w-auto">
                      <label className="text-xs font-medium text-gray-600">Photo</label>
                      <select
                        value={item.media}
                        onChange={(e) => handleDemoResultExistingMedia(index, e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
                      >
                        <option value="">None</option>
                        {media.map((m) => (
                          <option key={String(m._id)} value={String(m._id)}>
                            {String(m.originalName)}
                          </option>
                        ))}
                      </select>
                      <ImageUploadField
                        label="Or upload a new photo"
                        value={item.media || undefined}
                        previewUrl={item.url || undefined}
                        onChange={(mediaId, url) => handleDemoResultUpload(index, mediaId, url)}
                        helperText="JPEG, PNG, or WebP."
                      />
                      {item.media && (
                        <button
                          type="button"
                          onClick={() => handleDemoResultRemoveMedia(index)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Remove photo
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-2 w-full">
                    <label className="block text-sm font-medium text-gray-700">Description <span className="text-red-500">*</span></label>
                    <textarea
                      rows={2}
                      required
                      value={item.description}
                      onChange={(e) => updateDemoResultDescription(index, e.target.value)}
                      placeholder="Short description of the demo result"
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
                    />
                    <p className="text-xs text-gray-400">Max 500 characters.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDemoResult(index)}
                    disabled={form.demoResult.length <= 1}
                    className="text-xs text-red-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed self-start sm:self-end"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Maximum {MAX_DEMO_RESULTS} demo results. Each requires a photo and a short description.
            </p>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Frequently Asked Questions</label>
            <div className="flex items-center justify-between mb-2">
              <button
                type="button"
                onClick={addFaq}
                className="text-sm text-[#0E7C7B] hover:underline"
              >
                + Add FAQ
              </button>
            </div>
            {form.frequentlyAskedQuestions.length === 0 && (
              <p className="text-sm text-gray-500 italic">No FAQs added yet.</p>
            )}
            <div className="space-y-3">
              {form.frequentlyAskedQuestions.map((faq, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-3 p-3 border rounded-lg bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Question</label>
                    <input
                      type="text"
                      required
                      value={faq.question}
                      onChange={(e) => updateFaqQuestion(index, e.target.value)}
                      placeholder="Question"
                      className="block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Answer</label>
                    <textarea
                      rows={2}
                      required
                      value={faq.answer}
                      onChange={(e) => updateFaqAnswer(index, e.target.value)}
                      placeholder="Answer"
                      className="block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFaq(index)}
                    disabled={form.frequentlyAskedQuestions.length <= 1}
                    className="text-xs text-red-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Maximum 20 FAQs. Each question 1-300 characters; each answer 1-4000 characters.
            </p>
          </div>

          <div className="sm:col-span-2 flex gap-3">
            <button
              type="submit"
              className="rounded-md bg-[#0E7C7B] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b6564]"
            >
              {isEditing ? "Update Service" : "Create Service"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(null);
                  setForm({
                    title: "",
                    slug: "",
                    type: "",
                    category: "",
                    description: "",
                    overview: "",
                    keywords: "",
                    image: "",
                    imagePreview: null,
                    keyFeatures: [""],
                    demoResult: [{ media: "", url: "", altText: "", description: "" }],
                    frequentlyAskedQuestions: [{ question: "", answer: "" }],
                    status: "draft",
                  });
                  setSlugManuallyEdited(false);
                }}
                className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">Services List</h2>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : services.length === 0 ? (
          <p className="text-sm text-gray-500">No services found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-gray-700 font-semibold">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Slug</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {services.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-900">{s.title}</td>
                    <td className="p-3 text-gray-600 font-mono text-xs">{s.slug}</td>
                    <td className="p-3 text-gray-600 capitalize">{s.type}</td>
                    <td className="p-3 text-gray-600 capitalize">{s.category}</td>
                    <td className="p-3 capitalize">{s.status}</td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(s)}
                        className="text-[#0E7C7B] hover:underline font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(String(s._id))}
                        className="text-red-600 hover:underline font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
