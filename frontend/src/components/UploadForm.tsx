"use client";

import { useState } from "react";

export default function UploadForm() {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8000/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Error:", error);
      alert("Error uploading file. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 flex flex-col gap-8">
      <div className="w-full">
        <h2 className="text-2xl font-bold mb-4 text-center text-black dark:text-white">Upload Medical Record</h2>
        <form
          className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 dark:hover:bg-gray-800 dark:bg-gray-700 transition-colors ${dragActive ? "border-blue-500 bg-blue-50 dark:bg-gray-600" : "border-gray-300 dark:border-gray-600"
            }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onSubmit={handleSubmit}
        >
          <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-full">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <svg
                className="w-10 h-10 mb-3 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                ></path>
              </svg>
              <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                <span className="font-semibold">{file ? file.name : "Click to upload"}</span> or drag and drop
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">PDF, PNG, JPG (MAX. 10MB)</p>
            </div>
            <input id="dropzone-file" type="file" className="hidden" onChange={handleChange} />
          </label>
        </form>
        {file && (
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`mt-4 w-full px-4 py-2 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500"
              }`}
          >
            {loading ? "Analyzing..." : "Analyze with Gemini 3"}
          </button>
        )}
      </div>

      {result && (
        <div className="w-full p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-lg">
          <h3 className="text-xl font-bold mb-4 text-blue-600 dark:text-blue-400">Analysis Result</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-left">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Document Type</p>
              <p className="font-medium text-lg">{result.type || "Unknown"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
              <p className="font-medium text-lg">{result.date || "N/A"}</p>
            </div>
          </div>

          <div className="mb-4 text-left">
            <p className="text-sm text-gray-500 dark:text-gray-400">Summary</p>
            <p className="text-gray-700 dark:text-gray-300">{result.summary || result.plain_english_explanation || "No summary available."}</p>
          </div>

          {result.key_findings && (
            <div className="mb-4 text-left">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Key Findings</p>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-300">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {result.key_findings.map((finding: any, i: number) => (
                  <li key={i}>{finding}</li>
                ))}
              </ul>
            </div>
          )}

          {result.medications && result.medications.length > 0 && (
            <div className="text-left">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Medications Found</p>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Dosage</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Frequency</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-zinc-900 divide-y divide-gray-200 dark:divide-gray-700">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {result.medications.map((med: any, i: number) => (
                      <tr key={i}>
                        <td className="px-3 py-2 whitespace-nowrap text-sm font-medium">{med.name}</td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm">{med.dosage}</td>
                        <td className="px-3 py-2 whitespace-nowrap text-sm">{med.frequency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-zinc-800 text-left">
            <details>
              <summary className="cursor-pointer text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">View Raw JSON</summary>
              <pre className="mt-2 p-2 bg-gray-100 dark:bg-black rounded text-xs overflow-auto max-h-40">
                {JSON.stringify(result, null, 2)}
              </pre>
            </details>
          </div>
        </div>
      )}
    </div>
  );
}
