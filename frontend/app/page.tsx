"use client";

import { FormEvent, useMemo, useState } from "react";

interface SummarizeResponse {
  success: boolean;
  summary: string | null;
  message?: string;
}

export default function Home() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const apiUrl = useMemo(() => {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
      "http://localhost:5000";

    return `${baseUrl}/summarize`;
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const input = text.trim();

    if (!input) {
      setError("Please enter text to summarize.");
      setSummary("");
      return;
    }

    setIsLoading(true);
    setError("");
    setSummary("");

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: input }),
      });

      const data = (await response.json()) as SummarizeResponse;

      if (!response.ok || !data.success || !data.summary) {
        throw new Error(data.message || "The summary request failed.");
      }

      setSummary(data.summary);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong.";

      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen bg-[#f7f7f8] text-zinc-950">
      <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-zinc-950 p-4 text-white md:flex md:flex-col">
        <div className="mb-6 flex h-10 items-center rounded-md border border-white/15 px-3 text-sm font-medium">
          AI Summary Chatsss
        </div>
        <div className="space-y-2 text-sm text-zinc-300">
          <div className="rounded-md bg-white/10 px-3 py-2">Summarizer</div>
          <div className="rounded-md px-3 py-2 text-zinc-500">History</div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center border-b border-zinc-200 bg-white px-4 md:px-8">
          <h1 className="text-base font-semibold">Summarize Text</h1>
        </header>

        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 overflow-y-auto px-4 py-8 md:px-6">
            <div className="flex gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-emerald-600 text-sm font-semibold text-white">
                AI
              </div>
              <div className="max-w-[calc(100%-3rem)] rounded-lg bg-white px-4 py-3 text-sm leading-6 shadow-sm ring-1 ring-zinc-200">
                Paste any text below and I will summarize it with Groq.
              </div>
            </div>

            {text.trim() && (
              <div className="flex justify-end gap-4">
                <div className="max-w-[calc(100%-3rem)] whitespace-pre-wrap rounded-lg bg-zinc-900 px-4 py-3 text-sm leading-6 text-white shadow-sm">
                  {text}
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-zinc-300 text-sm font-semibold text-zinc-800">
                  You
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-emerald-600 text-sm font-semibold text-white">
                  AI
                </div>
                <div className="rounded-lg bg-white px-4 py-3 text-sm text-zinc-600 shadow-sm ring-1 ring-zinc-200">
                  Summarizing...
                </div>
              </div>
            )}

            {summary && (
              <div className="flex gap-4">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-emerald-600 text-sm font-semibold text-white">
                  AI
                </div>
                <div className="max-w-[calc(100%-3rem)] rounded-lg bg-white px-4 py-3 shadow-sm ring-1 ring-zinc-200">
                  <p className="mb-2 text-xs font-semibold uppercase text-zinc-500">
                    Summary
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-800">
                    {summary}
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-zinc-200 bg-white px-4 py-4 md:px-8"
          >
            <div className="mx-auto flex w-full max-w-3xl gap-3 rounded-lg border border-zinc-300 bg-white p-2 shadow-sm focus-within:border-zinc-500">
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Paste text to summarize..."
                rows={3}
                className="min-h-20 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 outline-none placeholder:text-zinc-400"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="h-10 shrink-0 rounded-md bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              >
                {isLoading ? "Loading" : "Submit"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
