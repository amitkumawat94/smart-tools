"use client";

import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import Leftbar from "../components/Leftbar";

type ChatRole = "assistant" | "user";

interface ChatMessage {
	id: string;
	role: ChatRole;
	content: string;
}

const initialMessages: ChatMessage[] = [
	{
		id: "welcome",
		role: "assistant",
		content: "Send a message below to start a chat.",
	},
];

export default function ChatsPage() {
	const [message, setMessage] = useState("");
	const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const scrollTargetRef = useRef<HTMLDivElement>(null);

	const apiUrl = useMemo(() => {
		const baseUrl =
			process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
			"http://localhost:5000/api";

		return `${baseUrl}/chat/stream`;
	}, []);

	useEffect(() => {
		scrollTargetRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, isLoading]);

	const appendToMessage = (id: string, chunk: string) => {
		setMessages((currentMessages) =>
			currentMessages.map((currentMessage) =>
				currentMessage.id === id
					? {
							 ...currentMessage,
						 content: `${currentMessage.content}${chunk}`,
					  }
					: currentMessage,
			),
		);
	};

	const handleSubmit = async (event?: FormEvent<HTMLFormElement>) => {
		event?.preventDefault();

		if (isLoading) {
			return;
		}

		const input = message.trim();

		if (!input) {
			setError("Please enter a message.");
			return;
		}

		const userMessage: ChatMessage = {
			id: `user-${Date.now()}`,
			role: "user",
			content: input,
		};
		const assistantMessage: ChatMessage = {
			id: `assistant-${Date.now()}`,
			role: "assistant",
			content: "",
		};

		setIsLoading(true);
		setError("");
		setMessage("");
		setMessages((currentMessages) => [
			...currentMessages,
			userMessage,
			assistantMessage,
		]);

		try {
			const response = await fetch(apiUrl, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ text: input }),
			});

			if (!response.ok) {
				let requestMessage = "The chat request failed.";

				try {
					const data = (await response.json()) as { message?: string };
					requestMessage = data.message || requestMessage;
				} catch {
					requestMessage = response.statusText || requestMessage;
				}

				throw new Error(requestMessage);
			}
			if (!response.body) {
				throw new Error("The browser did not receive a streaming response.");
			}

			const reader = response.body.getReader();
			const decoder = new TextDecoder();
			let streamedReply = "";

			while (true) {
				const { done, value } = await reader.read();
				if (done) {
					break;
				}

				const chunk = decoder.decode(value, { stream: true });
				streamedReply += chunk;

				appendToMessage(assistantMessage.id, chunk);
			}

			const finalChunk = decoder.decode();
			if (finalChunk) {
				streamedReply += finalChunk;
				appendToMessage(assistantMessage.id, finalChunk);
			}

			if (!streamedReply.trim()) {
				throw new Error("The assistant did not return a reply.");
			}
		} catch (requestError) {
			const requestMessage =
				requestError instanceof Error
					? requestError.message
					: "Something went wrong.";

			setError(requestMessage);
			setMessages((currentMessages) =>
				currentMessages.filter((currentMessage) => currentMessage.id !== assistantMessage.id),
			);
		} finally {
			setIsLoading(false);
		}
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (event.key === "Enter" && !event.shiftKey) {
			event.preventDefault();
			void handleSubmit();
		}
	};

	return (
		<main className="flex min-h-screen bg-[#f7f7f8] text-zinc-950">
			<Leftbar />

			<section className="flex min-w-0 flex-1 flex-col">
				<header className="flex h-14 items-center border-b border-zinc-200 bg-white px-4 md:px-8">
					<h1 className="text-base font-semibold">Chats</h1>
				</header>

				<div className="flex flex-1 flex-col overflow-hidden">
					<div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 overflow-y-auto px-4 py-8 md:px-6">
						{messages.map((chatMessage) => {
							const isAssistant = chatMessage.role === "assistant";

							return (
								<div
									key={chatMessage.id}
									className={`flex gap-4 ${isAssistant ? "" : "justify-end"}`}
								>
									{isAssistant && (
										<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-emerald-600 text-sm font-semibold text-white">
											AI
										</div>
									)}

									<div
										className={`max-w-[calc(100%-3rem)] whitespace-pre-wrap rounded-lg px-4 py-3 text-sm leading-6 shadow-sm ${
											isAssistant
												? "bg-white text-zinc-800 ring-1 ring-zinc-200"
												: "bg-zinc-900 text-white"
										}`}
									>
										{chatMessage.content || (
											<span className="text-zinc-500">Thinking...</span>
										)}
									</div>

									{!isAssistant && (
										<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-zinc-300 text-sm font-semibold text-zinc-800">
											You
										</div>
									)}
								</div>
							);
						})}

						{error && (
							<div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
								{error}
							</div>
						)}

						<div ref={scrollTargetRef} />
					</div>

					<form
						onSubmit={handleSubmit}
						className="border-t border-zinc-200 bg-white px-4 py-4 md:px-8"
					>
						<div className="mx-auto flex w-full max-w-3xl gap-3 rounded-lg border border-zinc-300 bg-white p-2 shadow-sm focus-within:border-zinc-500">
							<textarea
								value={message}
								onChange={(event) => setMessage(event.target.value)}
								onKeyDown={handleKeyDown}
								placeholder="Message AI..."
								rows={3}
								className="min-h-20 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 outline-none placeholder:text-zinc-400"
							/>
							<button
								type="submit"
								disabled={isLoading}
								className="h-10 shrink-0 rounded-md bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
							>
								{isLoading ? "Streaming" : "Submit"}
							</button>
						</div>
					</form>
				</div>
			</section>
		</main>
	);
}
