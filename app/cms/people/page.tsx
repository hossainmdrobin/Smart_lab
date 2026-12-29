"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useAppDispatch } from "@/src/lib/redux/hooks";
import { pushFlash } from "@/src/lib/redux/slices/notificationsSlice";
import {
  useGetPeopleQuery,
  useCreatePersonMutation,
  useUpdatePersonMutation,
  useDeletePersonMutation,
  type Person,
} from "@/src/lib/services/rtk/peopleApi";
import Card from "@/components/ui/Card";
import ImageUploadField from "@/components/cms/ImageUploadField";

export default function CmsPeoplePage() {
  const { data: people = [], isLoading, error } = useGetPeopleQuery();
  const [createPerson] = useCreatePersonMutation();
  const [updatePerson] = useUpdatePersonMutation();
  const [deletePerson] = useDeletePersonMutation();

  const dispatch = useAppDispatch();

  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    role: "research-associate",
    status: "current",
    bio: "",
    focusArea: "",
    education: "",
    email: "",
    orcid: "",
    googleScholar: "",
    github: "",
    personalWebsite: "",
    socialLinks: [] as Array<{ name: string; link: string }>,
    order: 0,
    photo: "",
    cv: "",
  });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        socialLinks: form.socialLinks
          .filter((link) => link.name.trim() || link.link.trim())
          .map((link) => ({ name: link.name.trim(), link: link.link.trim() })),
      };
      if (isEditing) {
        await updatePerson({ id: isEditing, data: payload }).unwrap();
        setIsEditing(null);
        dispatch(pushFlash({ message: "Person updated", type: "success" }));
      } else {
        await createPerson(payload).unwrap();
        dispatch(pushFlash({ message: "Person created", type: "success" }));
      }
                  setForm({
                    fullName: "",
                    role: "research-associate",
                    status: "current",
                    bio: "",
                    focusArea: "",
                    education: "",
                    email: "",
                    orcid: "",
                    googleScholar: "",
                    github: "",
                    personalWebsite: "",
                    socialLinks: [],
                    order: 0,
                    photo: "",
                    cv: "",
                  });
      setPhotoUrl(null);
    } catch (err: unknown) {
      const errMsg = (err as { data?: { error?: { message?: string } } })?.data?.error?.message || "Failed to save person";
      dispatch(pushFlash({ message: errMsg, type: "error" }));
    }
  }

  function handleEdit(person: Person) {
    setIsEditing(person._id);
    const photoObj = person.photo as { _id?: string; url?: string } | undefined;
    setForm({
      fullName: person.fullName || "",
      role: person.role || "research-associate",
      status: person.status || "current",
      bio: person.bio || "",
      focusArea: person.focusArea || "",
      education: person.education || "",
      email: person.email || "",
      orcid: person.orcid || "",
      googleScholar: person.googleScholar || "",
      github: person.github || "",
      personalWebsite: person.personalWebsite || "",
      socialLinks: Array.isArray(person.socialLinks)
        ? person.socialLinks.map((link) => ({ name: link.name || "", link: link.link || "" }))
        : [],
      order: person.order || 0,
      photo: photoObj?._id || (typeof person.photo === "string" ? person.photo : ""),
      cv: "",
    });
    setPhotoUrl(photoObj?.url || null);
  }

  function handleAddSocialLink() {
    setForm((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, { name: "", link: "" }],
    }));
  }

  function handleSocialLinkChange(
    index: number,
    field: "name" | "link",
    value: string,
  ) {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((link, i) =>
        i === index ? { ...link, [field]: value } : link,
      ),
    }));
  }

  function handleRemoveSocialLink(index: number) {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((_, i) => i !== index),
    }));
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this person?")) return;
    try {
      await deletePerson(id).unwrap();
    } catch (err: unknown) {
      const errMsg = (err as { data?: { error?: { message?: string } } })?.data?.error?.message || "Failed to delete";
      dispatch(pushFlash({ message: errMsg, type: "error" }));
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-[#10243A]">People / Team Management</h1>

      <Card className="p-5">
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">
          {isEditing ? "Edit Team Member" : "Add New Team Member"}
        </h2>
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            >
              <option value="principal-investigator">Principal Investigator</option>
              <option value="senior-research-associate">Senior Research Associate</option>
              <option value="research-associate">Research Associate</option>
              <option value="research-assistant">Research Assistant</option>
              <option value="student-trainee">Student / Trainee</option>
              <option value="collaborator">Collaborator</option>
              <option value="coordinator">Coordinator</option>
              <option value="alumni">Alumni</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            >
              <option value="current">Current</option>
              <option value="alumni">Alumni</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Biography</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Education</label>
            <input
              type="text"
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
              className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Focus Area (Optional)</label>
            <input
              type="text"
              value={form.focusArea}
              onChange={(e) => setForm({ ...form, focusArea: e.target.value })}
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
          <div className="sm:col-span-2">
            <span className="block text-sm font-medium text-gray-700">Social Links</span>
            <p className="mt-1 text-xs text-gray-500">
              Optional custom links. Name up to 60 characters; link must be a valid http(s) URL.
            </p>
            <div className="mt-2 flex flex-col gap-2">
              {form.socialLinks.map((link, index) => (
                <div key={index} className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <div className="sm:w-1/3">
                    <label
                      htmlFor={`social-link-name-${index}`}
                      className="block text-sm font-medium text-gray-700"
                    >
                      Name
                    </label>
                    <input
                      id={`social-link-name-${index}`}
                      type="text"
                      maxLength={60}
                      placeholder="e.g. LinkedIn"
                      value={link.name}
                      onChange={(e) => handleSocialLinkChange(index, "name", e.target.value)}
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
                    />
                  </div>
                  <div className="flex-1">
                    <label
                      htmlFor={`social-link-url-${index}`}
                      className="block text-sm font-medium text-gray-700"
                    >
                      Link
                    </label>
                    <input
                      id={`social-link-url-${index}`}
                      type="url"
                      placeholder="https://example.com/profile"
                      value={link.link}
                      onChange={(e) => handleSocialLinkChange(index, "link", e.target.value)}
                      className="mt-1 block w-full rounded-md border border-gray-300 p-2 text-sm shadow-sm focus:border-[#0E7C7B] focus:ring-[#0E7C7B]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveSocialLink(index)}
                    className="rounded-md bg-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAddSocialLink}
              className="mt-2 rounded-md bg-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
            >
              Add Social Link
            </button>
          </div>
          <div className="sm:col-span-2">
            <ImageUploadField
              label="Profile Photo"
              value={form.photo}
              previewUrl={photoUrl || undefined}
              onChange={(mediaId, url) => {
                setForm({ ...form, photo: mediaId });
                setPhotoUrl(url);
              }}
              helperText="Upload profile photo (JPEG, PNG, WebP up to 5MB)"
            />
          </div>
          <div className="sm:col-span-2 flex gap-3">
            <button
              type="submit"
              className="rounded-md bg-[#0E7C7B] px-4 py-2 text-sm font-medium text-white hover:bg-[#0b6564]"
            >
              {isEditing ? "Update Person" : "Create Person"}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={() => {
                  setIsEditing(null);
                  setForm({
                    fullName: "",
                    role: "research-associate",
                    status: "current",
                    bio: "",
                    focusArea: "",
                    education: "",
                    email: "",
                    orcid: "",
                    googleScholar: "",
                    github: "",
                    personalWebsite: "",
                    socialLinks: [],
                    order: 0,
                    photo: "",
                    cv: "",
                  });
                  setPhotoUrl(null);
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
        <h2 className="text-lg font-semibold text-[#10243A] mb-4">Team Members</h2>
        {isLoading ? (
          <p className="text-sm text-gray-500">Loading...</p>
        ) : error ? (
          <p className="text-sm text-red-600">Failed to load people</p>
        ) : people.length === 0 ? (
          <p className="text-sm text-gray-500">No team members found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-gray-700 font-semibold">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Email</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {people.map((p) => (
                  <tr key={String(p._id)} className="hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-900">{String(p.fullName)}</td>
                    <td className="p-3 capitalize">{String(p.role).replace("-", " ")}</td>
                    <td className="p-3 capitalize">{String(p.status)}</td>
                    <td className="p-3 text-gray-600">{p.email ? String(p.email) : "—"}</td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="text-[#0E7C7B] hover:underline font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(String(p._id))}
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
