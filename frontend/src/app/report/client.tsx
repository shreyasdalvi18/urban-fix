
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CameraDoodle, WrenchDoodle } from "@/components/doodles";
import { SiteHeader, SiteFooter } from "@/components/ui-brut";
import LocationPicker from "@/components/location-picker";

const API = "http://localhost:8080/api/v1";
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

type Option = {
  id: number;
  name: string;
};

type ComplaintResponse = {
  id?: string;
  message?: string;
  detail?: string;
};

export default function ReportClient() {
  const router = useRouter();

  const [categories, setCategories] = useState<Option[]>([]);
  const [wards, setWards] = useState<Option[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [severity, setSeverity] = useState("MEDIUM");
  const [wardId, setWardId] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [complaintId, setComplaintId] = useState("");

  useEffect(() => {
    async function loadOptions() {
      try {
        const [categoryResponse, wardResponse] = await Promise.all([
          fetch(`${API}/categories`),
          fetch(`${API}/wards`),
        ]);

        if (!categoryResponse.ok || !wardResponse.ok) {
          throw new Error("Could not load categories or wards.");
        }

        const categoryData = await categoryResponse.json();
        const wardData = await wardResponse.json();

        setCategories(categoryData);
        setWards(wardData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the backend. Make sure Spring Boot is running."
        );
      } finally {
        setLoadingOptions(false);
      }
    }

    loadOptions();
  }, []);

  useEffect(() => {
    return () => {
      if (photo) {
        URL.revokeObjectURL(photo);
      }
    };
  }, [photo]);

  function handlePhotoChange(file: File | undefined) {
    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      setError("Only JPEG and PNG photos are allowed.");
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setError("Photo must be 5 MB or smaller.");
      return;
    }

    setError("");
    setPhotoFile(file);
    setPhoto(URL.createObjectURL(file));
  }

  async function submitComplaint(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (latitude === null || longitude === null) {
      setError("Please select the complaint location on the map.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API}/complaints`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          categoryId: Number(categoryId),
          wardId: Number(wardId),
          address,
          latitude,
          longitude,
          severity,
        }),
      });

      const responseText = await response.text();

      let data: ComplaintResponse = {};

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `Server returned an invalid response (${response.status}).`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            data.detail ||
            `Complaint submission failed (${response.status}).`
        );
      }

      if (!data.id) {
        throw new Error(
          "Complaint was submitted, but no complaint ID was returned."
        );
      }

      setComplaintId(data.id);

      if (photoFile) {
        const formData = new FormData();
        formData.append("file", photoFile);

        try {
          const photoResponse = await fetch(
            `${API}/complaints/${data.id}/photo`,
            {
              method: "POST",
              credentials: "include",
              body: formData,
            }
          );

          if (!photoResponse.ok) {
            const photoError = await photoResponse.text();
            let message = `Photo upload failed (${photoResponse.status}).`;

            try {
              const photoData = JSON.parse(photoError);
              message = photoData.detail || photoData.message || message;
            } catch {
              // Keep the default error message.
            }

            setError(
              `Your complaint was saved successfully, but the photo could not be uploaded. ${message}`
            );
          }
        } catch {
          setError(
            "Your complaint was saved successfully, but the photo upload failed. Please try again later."
          );
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="pill-brut bg-accent">New complaint</span>
            <h1 className="mt-3 text-3xl font-black uppercase tracking-wide sm:text-4xl">
              Tell us what&apos;s broken
            </h1>
          </div>

          <WrenchDoodle className="hidden h-14 w-14 shrink-0 text-ink sm:block" />
        </div>

        {complaintId ? (
          <div className="brut mt-8 bg-low p-6">
            <h2 className="text-xl font-black uppercase tracking-wide">
              Complaint filed!
            </h2>

            <p className="mt-2 text-sm">
              Your complaint has been saved successfully.
            </p>

            <p className="mt-3 break-all text-sm">
              Reference: <strong>{complaintId}</strong>
            </p>

            {error && (
              <p className="mt-3 text-sm font-bold text-red-600">
                {error}
              </p>
            )}

            <button
              onClick={() => router.push("/complaints")}
              className="btn-brut mt-5 bg-ink text-background"
            >
              Go to my complaints
            </button>
          </div>
        ) : (
          <form
            className="brut mt-8 space-y-6 p-6"
            onSubmit={submitComplaint}
          >
            <div>
              <label className="text-xs font-bold uppercase tracking-widest">
                Complaint title
              </label>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={200}
                className="input-brut mt-1"
                placeholder="e.g. Large pothole near main road"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest">
                Describe the issue
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                required
                className="input-brut mt-1 resize-y"
                placeholder="Describe the problem, how long it has been there, and who it affects…"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest">
                  Category
                </label>

                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="input-brut mt-1"
                  required
                  disabled={loadingOptions}
                >
                  <option value="">Select a category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-widest">
                  Severity
                </label>

                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="input-brut mt-1"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest">
                Photo evidence
              </label>

              <label className="brut-flat mt-1 flex cursor-pointer flex-col items-center gap-2 bg-secondary px-4 py-8 text-center">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo}
                    alt="Selected evidence"
                    className="max-h-48 brut-flat object-cover"
                  />
                ) : (
                  <>
                    <CameraDoodle className="h-12 w-12 text-ink" />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      Tap to add a photo
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => {
                    handlePhotoChange(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>

              <p className="mt-1 text-xs">
                JPEG or PNG only. Maximum size: 5 MB.
                {photoFile ? ` Selected: ${photoFile.name}` : ""}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest">
                  Ward
                </label>

                <select
                  value={wardId}
                  onChange={(e) => setWardId(e.target.value)}
                  className="input-brut mt-1"
                  required
                  disabled={loadingOptions}
                >
                  <option value="">Select your ward</option>

                  {wards.map((ward) => (
                    <option key={ward.id} value={ward.id}>
                      {ward.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-widest">
                  Landmark / address
                </label>

                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input-brut mt-1"
                  placeholder="Near Mhatre Bridge, Karve Road"
                  required
                />
              </div>
            </div>

            <div>
              <LocationPicker
                onLocationChange={(lat, lng) => {
                  setLatitude(lat);
                  setLongitude(lng);
                }}
              />
            </div>

            {error && (
              <p className="text-sm font-bold text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={
                loading ||
                loadingOptions ||
                categories.length === 0 ||
                wards.length === 0
              }
              className="btn-brut w-full bg-accent text-ink disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit complaint"}
            </button>
          </form>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
