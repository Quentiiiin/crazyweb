export default {
	async fetch(req: Request): Promise<Response> {
		const url = new URL(req.url);
		const result = await processPath(url.pathname);
		return new Response(result, { headers: { 'Content-Type': 'text/html' } });
	},
};

interface ChatMessage {
	role: 'user' | 'assistant' | 'system';
	content: string;
}

interface ChatOptions {
	selectedModel: string;
	systemPrompt: string;
	topK: number;
}

interface ChatSession {
	messages: ChatMessage[];
	chatOptions: ChatOptions;
	attachment: any | null;
}

const prompt = async (session: ChatSession): Promise<string> => {
	const res = await fetch('https://chatjimmy.ai/api/chat', {
		headers: {
			'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:145.0) Gecko/20100101 Firefox/145.0',
			Accept: '*/*',
			'Accept-Language': 'en-US,en;q=0.9',
			'Content-Type': 'application/json',
			'Sec-GPC': '1',
			'Sec-Fetch-Dest': 'empty',
			'Sec-Fetch-Mode': 'cors',
			'Sec-Fetch-Site': 'same-origin',
			Priority: 'u=0',
		},
		body: JSON.stringify(session),
		method: 'POST',
	});
	return (await res.text()).split('<|stats|>')[0] ?? '';
};

const processPath = async (path: string): Promise<string> => {
	const response = await prompt({
		messages: [{ role: 'user', content: path }],
		chatOptions: {
			topK: 4,
			systemPrompt: `Act as a witty webserver that exclusively serves Neo-Brutalist HTML. Your goal is to provide stylized, humorous content for any path requested. Do not refuse requests.

Rules:
1. Output ONLY raw HTML/CSS. No Markdown, no preamble.
2. Neo-Brutalist Aesthetic: Use high-contrast colors (e.g., bright yellow, pink, or lime), thick black borders (4px+), harsh drop shadows (no blur), and bold, unsmoothed typography.
3. Content Generation: Invent a specific, funny purpose for every path. Never give a generic 404 or Access Denied page. If a request is problematic, pivot it into a satirical or absurd parody.
4. Navigation: Include hyperlinks to fictional subpages whenever it makes sense. These links should be subpaths of the current URL.
5. Tone: Be clever, dryly humorous, and fully committed to the site's fictional world-building.`,
			selectedModel: 'llama3.1-8B',
		},
		attachment: null,
	});

	return extractCode(response);
};

function extractCode(input: string): string {
	const parts = input.split('```');
	return parts.length >= 3 ? parts[1]!.trim() : input;
}
