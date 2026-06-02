"use client";

import { useState } from "react";
import { z } from "zod";
import { InputHTMLAttributes } from "react";

interface DirectoryInputProps extends InputHTMLAttributes<HTMLInputElement> {
  webkitdirectory?: string;
}

const topicSchema = z.object({
  topic: z.string().min(1, "Topic is required"),
  subTopics: z
    .array(z.string().min(1, "Subtopic cannot be empty"))
    .min(1, "At least one subtopic is required"),
  path: z.string().min(1, "File path is required"),
});

type TopicFormData = z.infer<typeof topicSchema>;

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    topic: "",
    subTopics: [""],
    path: "",
  });

  const handleTopicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, topic: e.target.value }));
  };

  const handlePathChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Extract directory path from first file
      const filePath = files[0].webkitRelativePath || files[0].name;
      const dirPath = filePath.substring(0, filePath.lastIndexOf("/"));
      setFormData((prev) => ({ ...prev, path: dirPath || files[0].name }));
    }
  };

  const handleSubtopicChange = (index: number, value: string) => {
    setFormData((prev) => {
      const newSubTopics = [...prev.subTopics];
      newSubTopics[index] = value;
      return { ...prev, subTopics: newSubTopics };
    });
  };

  const addSubtopic = () => {
    setFormData((prev) => ({
      ...prev,
      subTopics: [...prev.subTopics, ""],
    }));
  };

  const removeSubtopic = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      subTopics: prev.subTopics.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    try {
      // Filter out empty subtopics before validation
      const cleanedData = {
        ...formData,
        subTopics: formData.subTopics.filter((s) => s.trim() !== ""),
      };

      // Validate on frontend
      const validated: TopicFormData = topicSchema.parse(cleanedData);

      setLoading(true);
      const response = await fetch("/api/topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!response.ok) {
        throw new Error("Failed to submit form");
      }

      setSuccess(true);
      setFormData({ topic: "", subTopics: [""], path: "" });
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 font-sans">
      <main className="w-full max-w-2xl mx-auto px-6 py-12">
        <div className="bg-slate-800 rounded-lg shadow-2xl p-8 border border-slate-700">
          <h1 className="mb-8 text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
            Create Topic
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Topic Input */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-slate-200">
                Topic
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={handleTopicChange}
                placeholder="Enter topic name"
                className="rounded-md border border-slate-600 bg-slate-700 px-4 py-2.5 text-slate-50 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
              />
            </div>

            {/* Subtopics Section */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-200">
                  Subtopics
                </label>
                <button
                  type="button"
                  onClick={addSubtopic}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition"
                >
                  <span className="text-lg">+</span>
                  Add Subtopic
                </button>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {formData.subTopics.map((subtopic, index) => (
                  <div key={index} className="flex gap-2 items-end">
                    <input
                      type="text"
                      value={subtopic}
                      onChange={(e) =>
                        handleSubtopicChange(index, e.target.value)
                      }
                      placeholder={`Subtopic ${index + 1}`}
                      className="flex-1 rounded-md border border-slate-600 bg-slate-700 px-4 py-2.5 text-slate-50 placeholder-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                    />
                    {formData.subTopics.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSubtopic(index)}
                        className="px-3 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-md transition"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Directory Picker Input */}
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-semibold text-slate-200"
                htmlFor="path-input"
              >
                Destination Path
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 text-slate-400">
                  {/* A nice folder icon */}
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7M3 7l9-4 9 4m0 0v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7"
                    />
                  </svg>
                </div>
                <input
                  id="path-input"
                  type="text"
                  value={formData.path || ""}
                  // Assuming you have a handler like this to update your state
                  onChange={(e) =>
                    setFormData({ ...formData, path: e.target.value })
                  }
                  placeholder="e.g., /home/krish/Documents"
                  className="w-full rounded-md border-2 border-slate-600 bg-slate-700 py-3 pl-10 pr-4 text-sm text-slate-50 placeholder-slate-400 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <p className="text-xs text-slate-400">
                Paste the absolute path where you want the Markdown file saved.
              </p>
            </div>

            {/* Error and Success Messages */}
            {error && (
              <div className="p-3 rounded-md bg-red-900/30 border border-red-700 text-red-300 text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 rounded-md bg-green-900/30 border border-green-700 text-green-300 text-sm">
                ✓ Form submitted successfully!
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:from-slate-600 disabled:to-slate-600 text-white font-semibold rounded-md transition"
            >
              {loading ? "Submitting..." : "Submit"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
