"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { pushFlash } from "@/src/lib/redux/slices/notificationsSlice";
import {
  useGetResearchThemesQuery,
  useCreateResearchThemeMutation,
  useUpdateResearchThemeMutation,
  useDeleteResearchThemeMutation,
} from "@/src/lib/services/rtk/researchThemesApi";
import Card from "@/components/ui/Card";
import { useGetMediaQuery } from "@/src/lib/services/rtk/mediaApi";
import ImageUploadField from "@/components/cms/ImageUploadField";

const EMPTY_FORM = {
  name: "",
  slug: "",
  description: "",
  featured: false,
  order: 0,
  backgroundImage: "",
};

export default function CmsResearchThemesPage() {
  const { data: themes = [], isLoading, error } = useGetResearchThemesQuery();
  const {
    data: mediaList = [],
    isLoading: isMediaLoading,
    error: mediaError,
    refetch: refetchMedia,
  } = useGetMediaQuery();
  const [createTheme] = useCreateResearchThemeMutation();
  const [updateTheme] = useUpdateResearchThemeMutation();
  const [deleteTheme] = useDeleteResearchThemeMutation();

  const dispatch = useAppDispatch();

  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [backgroundImageUrl, setBackgroundImageUrl] = useState<string | null>(null);

  const selectedMedia = mediaList.find(
    (media) => String(media._id) === form.backgroundImage,
  );
  const backgroundPreviewUrl =
    (selectedMedia && typeof selectedMedia.url === "string"
      ? selectedMedia.url
      : "") || backgroundImageUrl;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        backgroundImage: form.backgroundImage || null,
      };
      if (isEditing) {
        await updateTheme({ id: isEditing, data: payload }).unwrap();
        setIsEditing(null);
        dispatch(pushFlash({ message: "Research theme updated", type: "success" }));
      } else {
        await createTheme(payload).unwrap();
        dispatch(pushFlash({ message: "Research theme created", type: "success" }));
      }
      setForm({ ...EMPTY_FORM });
      setBackgroundImageUrl(null);
    } catch (err: unknown) {
      const errMsg = (err as { data?: { error?: { message?: string } } })?.data?.error?.message || "Failed to save research theme";
      dispatch(pushFlash({ message: errMsg, type: "error" }));
    }
  }

  function handleEdit(theme: Record<string, unknown>) {
    setIsEditing(theme._id as string);
    const bgImage = theme.backgroundImage as
      | string
      | { _id?: unknown; url?: unknown }
      | null
      | undefined;
    const backgroundImageId =
      typeof bgImage === "string"
        ? bgImage
        : bgImage && typeof bgImage === "object" && bgImage._id
          ? String(bgImage._id)
          : "";
    const backgroundImagePreviewUrl =
      bgImage && typeof bgImage === "object" && "url" in bgImage
        ? String(bgImage.url ?? "")
        : "";
    setBackgroundImageUrl(backgroundImagePreviewUrl || null);
    setForm({
      name: (theme.name as string) || "",
      slug: (theme.slug as string) || "",
      description: (theme.description as string) || "",
      featured: (theme.featured as boolean) || false,
      order: (theme.order as number) || 0,
      backgroundImage: backgroundImageId,
    });
  }

  function clearBackgroundImage() {
    setForm((prev) => ({ ...prev, backgroundImage: "" }));
    setBackgroundImageUrl(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this research theme?")) return;
    try {
      await deleteTheme(id).unwrap();
    } catch (err: unknown) {
      const errMsg = (err as { data?: { error?: { message?: string } } })?.data?.error?.message || "Failed to delete";
      dispatch(pushFlash({ message: errMsg, type: "error" }));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#10243A]">Research Themes Management</h1>
      </div>

      <Card className="p-5">
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">
          {isEditing ? "Edit Research Theme" : "Add New Research Theme"}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Slug (URL-friendly)</label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Display Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div className="flex items-center pt-5">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-[#0E7C7B] focus:ring-[#0E7C7B]"
              />
              Featured Theme
            </label>
          </div>
          <div className="sm:col-span-2">
            <fieldset>
              <legend className="text-sm font-medium text-gray-700">
                Card Background Image (optional)
              </legend>
              {backgroundPreviewUrl ? (
                <div className="mt-2">
                  <div className="h-40 w-full overflow-hidden rounded-md border border-gray-300 bg-gray-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={backgroundPreviewUrl}
                      alt="Selected background image preview"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={clearBackgroundImage}
                    className="mt-2 text-sm font-medium text-red-600 hover:underline"
                  >
                    Remove background image
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-sm text-gray-500">
                  No background image selected. The card will use the default
                  bordered style.
                </p>
              )}

              <label className="mt-4 flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                <input
                  type="radio"
                  name="backgroundImage"
                  checked={!form.backgroundImage}
                  onChange={clearBackgroundImage}
                  className="h-4 w-4 border-gray-300 text-[#0E7C7B] focus:ring-[#0E7C7B]"
                />
                No background image
              </label>

              {isMediaLoading ? (
                <p className="mt-3 text-sm text-gray-500">
                  Loading media library...
                </p>
              ) : mediaError ? (
                <p className="mt-3 text-sm text-red-600">
                  Failed to load media library. You can upload a new image
                  below.
                </p>
              ) : mediaList.length === 0 ? (
                <p className="mt-3 text-sm text-gray-500">
                  No media assets found. Upload a new background image below.
                </p>
              ) : (
                <div className="mt-3 grid max-h-64 grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4 lg:grid-cols-6">
                  {mediaList.map((media) => {
                    const mediaId = String(media._id);
                    const mediaUrl =
                      typeof media.url === "string" ? media.url : "";
                    const mediaLabel =
                      typeof media.filename === "string" && media.filename
                        ? media.filename
                        : mediaId;
                    const isSelected = form.backgroundImage === mediaId;
                    return (
                      <label
                        key={mediaId}
                        htmlFor={`background-image-${mediaId}`}
                        className={`flex cursor-pointer flex-col gap-2 rounded-md p-2 ${
                          isSelected
                            ? "bg-gray-50 ring-2 ring-[#0E7C7B]"
                            : "ring-1 ring-gray-200"
                        }`}
                      >
                        <input
                          id={`background-image-${mediaId}`}
                          type="radio"
                          name="backgroundImage"
                          value={mediaId}
                          checked={isSelected}
                          onChange={() => {
                            setForm((prev) => ({
                              ...prev,
                              backgroundImage: mediaId,
                            }));
                            setBackgroundImageUrl(mediaUrl || null);
                          }}
                          className="h-4 w-4 border-gray-300 text-[#0E7C7B] focus:ring-[#0E7C7B]"
                        />
                        {mediaUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={mediaUrl}
                            alt={mediaLabel}
                            className="h-20 w-full rounded object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-20 w-full items-center justify-center rounded bg-gray-100 text-xs text-gray-400">
                            No preview
                          </div>
                        )}
                        <span className="truncate text-xs text-gray-600">
                          {mediaLabel}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className="mt-4">
                <ImageUploadField
                  key={form.backgroundImage || "no-background-image"}
                  label="Upload New Background Image"
                  value={form.backgroundImage}
                  previewUrl={backgroundPreviewUrl || undefined}
                  onChange={(mediaId, url) => {
                    setForm((prev) => ({
                      ...prev,
                      backgroundImage: mediaId,
                    }));
                    setBackgroundImageUrl(url);
                    void refetchMedia();
                  }}
                  helperText="JPEG, PNG, or WebP up to 5MB. Uploading auto-selects the new image."
                />
              </div>
            </fieldset>
          </div>
          <div className="sm:col-span-2 flex gap-3">
            <button
              type="submit"
              className="rounded-md bg-[#0E7C7B] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b6564]"
            >
              {isEditing ? "Update Theme" : "Create Theme"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(null);
                  setForm({ ...EMPTY_FORM });
                  setBackgroundImageUrl(null);
                }}
                className="rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">Existing Research Themes</h2>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : error ? (
          <p className="text-sm text-red-600">Failed to load research themes</p>
        ) : themes.length === 0 ? (
          <p className="text-sm text-gray-500">No research themes found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-gray-700 font-semibold">
                <tr>
                  <th className="p-3">Order</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Slug</th>
                  <th className="p-3">Featured</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {themes.map((theme) => (
                  <tr key={String(theme._id)} className="hover:bg-gray-50">
                    <td className="p-3">{Number(theme.order || 0)}</td>
                    <td className="p-3 font-medium text-gray-900">{String(theme.name)}</td>
                    <td className="p-3 text-gray-600">{String(theme.slug)}</td>
                    <td className="p-3">{theme.featured ? "Yes" : "No"}</td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(theme)}
                        className="text-[#0E7C7B] hover:underline font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(String(theme._id))}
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
