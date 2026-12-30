"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { pushFlash } from "@/src/lib/redux/slices/notificationsSlice";
import {
  useGetPublicationsQuery,
  useCreatePublicationMutation,
  useUpdatePublicationMutation,
  useDeletePublicationMutation,
  type Publication,
  type Author,
} from "@/src/lib/services/rtk/publicationsApi";
import { useGetPeopleQuery } from "@/src/lib/services/rtk/peopleApi";
import Card from "@/components/ui/Card";

export default function CmsPublicationsPage() {
  const { data: pubs = [], isLoading } = useGetPublicationsQuery();
  const { data: people = [] } = useGetPeopleQuery();
  const [createPub] = useCreatePublicationMutation();
  const [updatePub] = useUpdatePublicationMutation();
  const [deletePub] = useDeletePublicationMutation();

  const dispatch = useAppDispatch();

  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    authors: [] as Author[],
    journal: "",
    year: new Date().getFullYear(),
    type: "journal-article",
    status: "published",
    doi: "",
    publisherUrl: "",
    abstract: "",
    featured: false,
  });

  function addAuthor() {
    setForm((prev) => ({
      ...prev,
      authors: [...prev.authors, { person: null, name: "" }],
    }));
  }

  function removeAuthor(index: number) {
    setForm((prev) => ({
      ...prev,
      authors: prev.authors.filter((_, i) => i !== index),
    }));
  }

  function moveAuthor(index: number, direction: "up" | "down") {
    setForm((prev) => {
      const newAuthors = [...prev.authors];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= newAuthors.length) return prev;
      [newAuthors[index], newAuthors[targetIndex]] = [newAuthors[targetIndex], newAuthors[index]];
      return { ...prev, authors: newAuthors };
    });
  }

  function updateAuthorName(index: number, name: string) {
    setForm((prev) => ({
      ...prev,
      authors: prev.authors.map((a, i) => (i === index ? { ...a, name } : a)),
    }));
  }

  function updateAuthorPerson(index: number, personId: string | null) {
    setForm((prev) => ({
      ...prev,
      authors: prev.authors.map((a, i) =>
        i === index
          ? { ...a, person: personId, name: personId ? getPersonName(personId) ?? a.name : a.name }
          : a,
      ),
    }));
  }

  function getPersonName(personId: string): string | undefined {
    const person = people.find((p) => String(p._id) === personId);
    return person?.fullName;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (form.authors.some((a) => !a.name.trim())) {
        return;
      }
      const payload = {
        ...form,
        authors: form.authors.map((a) => ({
          person: a.person,
          name: a.name.trim(),
        })),
      };
      if (isEditing) {
        await updatePub({ id: isEditing, data: payload }).unwrap();
        setIsEditing(null);
        dispatch(pushFlash({ message: "Publication updated", type: "success" }));
      } else {
        await createPub(payload).unwrap();
        dispatch(pushFlash({ message: "Publication created", type: "success" }));
      }
      setForm({
        title: "",
        authors: [],
        journal: "",
        year: new Date().getFullYear(),
        type: "journal-article",
        status: "published",
        doi: "",
        publisherUrl: "",
        abstract: "",
        featured: false,
      });
    } catch (err: unknown) {
      const errMsg = (err as { data?: { error?: { message?: string } } })?.data?.error?.message || "Failed to save publication";
      dispatch(pushFlash({ message: errMsg, type: "error" }));
    }
  }

  function handleEdit(pub: Publication) {
    setIsEditing(pub._id);
    setForm({
      title: pub.title || "",
      authors: pub.authors?.map((a) => ({ person: a.person, name: a.name })) || [],
      journal: pub.journal || "",
      year: pub.year || new Date().getFullYear(),
      type: pub.type || "journal-article",
      status: pub.status || "published",
      doi: pub.doi || "",
      publisherUrl: pub.publisherUrl || "",
      abstract: pub.abstract || "",
      featured: pub.featured || false,
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete publication?")) return;
    try {
      await deletePub(id).unwrap();
    } catch (err: unknown) {
      const errMsg = (err as { data?: { error?: { message?: string } } })?.data?.error?.message || "Failed";
      dispatch(pushFlash({ message: errMsg, type: "error" }));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-[#10243A]">Publications Management</h1>

      <Card className="p-5">
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">
          {isEditing ? "Edit Publication" : "Add Publication"}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Title</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">Authors</label>
              <button
                type="button"
                onClick={addAuthor}
                className="text-sm text-[#0E7C7B] hover:underline"
              >
                + Add Author
              </button>
            </div>
            {form.authors.length === 0 && (
              <p className="text-sm text-gray-500 italic">No authors added yet. Click &ldquo;Add Author&rdquo; to add one.</p>
            )}
            <div className="space-y-3">
              {form.authors.map((author, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-3 items-start p-3 border rounded-lg bg-gray-50">
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Author Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={author.name}
                      onChange={(e) => updateAuthorName(index, e.target.value)}
                      placeholder="Enter author name"
                      className="block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Link to Team Member (optional)</label>
                    <select
                      value={author.person || ""}
                      onChange={(e) => updateAuthorPerson(index, e.target.value || null)}
                      className="block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
                    >
                      <option value="">— None (external author) —</option>
                      {people.map((person) => (
                        <option key={String(person._id)} value={String(person._id)}>
                          {person.fullName} ({person.role})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1 sm:justify-end">
                    <button
                      type="button"
                      onClick={() => moveAuthor(index, "up")}
                      disabled={index === 0}
                      className="text-xs text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ↑ Up
                    </button>
                    <button
                      type="button"
                      onClick={() => moveAuthor(index, "down")}
                      disabled={index === form.authors.length - 1}
                      className="text-xs text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      ↓ Down
                    </button>
                    <button
                      type="button"
                      onClick={() => removeAuthor(index)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Journal / Venue</label>
            <input
              type="text"
              required
              value={form.journal}
              onChange={(e) => setForm({ ...form, journal: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Year</label>
            <input
              type="number"
              required
              value={form.year}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            >
              <option value="journal-article">Journal Article</option>
              <option value="review">Review</option>
              <option value="preprint">Preprint</option>
              <option value="other">Other</option>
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
          <div>
            <label className="block text-sm font-medium text-gray-700">DOI</label>
            <input
              type="text"
              value={form.doi}
              onChange={(e) => setForm({ ...form, doi: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Publisher URL</label>
            <input
              type="url"
              value={form.publisherUrl}
              onChange={(e) => setForm({ ...form, publisherUrl: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Abstract</label>
            <textarea
              rows={3}
              value={form.abstract}
              onChange={(e) => setForm({ ...form, abstract: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm"
            />
          </div>
          <div className="sm:col-span-2 flex items-center">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-[#0E7C7B]"
              />
              Featured Publication
            </label>
          </div>
          <div className="sm:col-span-2 flex gap-3">
            <button
              type="submit"
              className="rounded-md bg-[#0E7C7B] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b6564]"
            >
              {isEditing ? "Update Publication" : "Create Publication"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(null);
                  setForm({
                    title: "",
                    authors: [],
                    journal: "",
                    year: new Date().getFullYear(),
                    type: "journal-article",
                    status: "published",
                    doi: "",
                    publisherUrl: "",
                    abstract: "",
                    featured: false,
                  });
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
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">Publications List</h2>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : pubs.length === 0 ? (
          <p className="text-sm text-gray-500">No publications found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-gray-700 font-semibold">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Journal</th>
                  <th className="p-3">Year</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pubs.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-900">{p.title}</td>
                    <td className="p-3 text-gray-600">{p.journal}</td>
                    <td className="p-3">{p.year}</td>
                    <td className="p-3 capitalize">{p.status}</td>
                    <td className="p-3 text-right space-x-2">
                      <button onClick={() => handleEdit(p)} className="text-[#0E7C7B] hover:underline font-medium">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="text-red-600 hover:underline font-medium">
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
