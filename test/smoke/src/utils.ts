/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Suite, Context } from 'mocha';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { Application, ApplicationOptions, IModelConfigSection, Logger } from '../../automation';

export interface MockLlmServer {
	readonly port: number;
	readonly url: string;
	requestCount(): number;
	getRequests(): readonly { readonly path: string; readonly method: string; readonly body: unknown }[];
	closeConnections(): void;
	close(): Promise<void>;
}

/**
 * Checks only the latest user message so scenario tags from earlier turns cannot match.
 * The runtime may append text-only user items that contain only `<system_reminder>` blocks
 * (for example, when deferred tools are available) after the prompt; those are skipped.
 */
export function latestUserInputCarriesTag(body: unknown, scenarioTag: string): boolean {
	if (!body || typeof body !== 'object') {
		return false;
	}
	const request = body as Record<string, unknown>;
	const input = request.messages ?? request.input;
	if (!Array.isArray(input)) {
		return false;
	}

	for (let i = input.length - 1; i >= 0; i--) {
		const item: unknown = input[i];
		if (!item || typeof item !== 'object' || (item as Record<string, unknown>).role !== 'user') {
			continue;
		}
		const content = (item as Record<string, unknown>).content;
		const text = getMessageText(content);
		const withoutReminders = text.replace(/<system_reminder>[\s\S]*?<\/system_reminder>/g, '');
		if (isTextOnly(content) && withoutReminders !== text && !withoutReminders.trim()) {
			continue;
		}
		return text.includes(scenarioTag);
	}
	return false;
}

function getMessageText(content: unknown): string {
	if (typeof content === 'string') {
		return content;
	}
	if (!Array.isArray(content)) {
		return '';
	}
	return content.map((part: unknown) => {
		const text = part && typeof part === 'object' ? (part as Record<string, unknown>).text : undefined;
		return typeof text === 'string' ? text : '';
	}).join('');
}

function isTextOnly(content: unknown): boolean {
	return typeof content === 'string' || (Array.isArray(content) && content.every((part: unknown) => {
		const record = part && typeof part === 'object' ? part as Record<string, unknown> : undefined;
		return (record?.type === 'input_text' || record?.type === 'text') && typeof record.text === 'string';
	}));
}

/**
 * The model-configuration readout the mock server's `mock-config-model` must
 * show before any option is picked, i.e. the labels of its two schema defaults:
 * reasoning effort `medium` (the `mock-config` family default) and the `default`
 * billing tier's 272000-token context window.
 */
export const MOCK_CONFIG_MODEL_DEFAULT_LABEL = 'Medium \u00b7 272K';

/**
 * Every option `mock-config-model` declares in its configuration schema, in the
 * order the model details page renders them. The `Effort Level`
 * options come from `capabilities.supports.reasoning_effort`, the `Context Size`
 * options from the `default` / `long_context` billing tiers (272000 and
 * `max_context_window_tokens - max_output_tokens` = 922000, which
 * `formatTokenCount` renders as "1M" via its `>900K → 1M` branch).
 *
 * `checked` reflects the pristine state — the schema default of each group — so
 * this snapshot is only valid before any option has been selected.
 */
export const MOCK_CONFIG_MODEL_DEFAULT_SECTIONS: readonly IModelConfigSection[] = [
	{
		header: 'Effort Level',
		options: [
			{ label: 'Low', checked: false },
			{ label: 'Medium', checked: true },
			{ label: 'High', checked: false },
		],
	},
	{
		header: 'Context Size',
		options: [
			{ label: '272K', checked: true },
			{ label: '1M', checked: false },
		],
	},
];

export function describeRepeat(n: number, description: string, callback: (this: Suite) => void): void {
	for (let i = 0; i < n; i++) {
		describe(`${description} (iteration ${i})`, callback);
	}
}

export function itRepeat(n: number, description: string, callback: (this: Context) => any): void {
	for (let i = 0; i < n; i++) {
		it(`${description} (iteration ${i})`, callback);
	}
}

export function installAllHandlers(logger: Logger, optionsTransform?: (opts: ApplicationOptions) => ApplicationOptions, beforeStart?: (app: Application) => Promise<void> | void) {
	installDiagnosticsHandler(logger);
	installAppBeforeHandler(optionsTransform, beforeStart);
	installAppAfterHandler();
}

export function installDiagnosticsHandler(logger: Logger, appFn?: () => Application | undefined) {

	// Before each suite
	before(async function () {
		const suiteTitle = this.currentTest?.parent?.title;
		logger.log('');
		logger.log(`>>> Suite start: '${suiteTitle ?? 'unknown'}' <<<`);
		logger.log('');
	});

	// Before each test
	beforeEach(async function () {
		const testTitle = this.currentTest?.title;
		logger.log('');
		logger.log(`>>> Test start: '${testTitle ?? 'unknown'}' <<<`);
		logger.log('');

		const app: Application = appFn?.() ?? this.app;
		await app?.startTracing(testTitle ?? 'unknown');
	});

	// After each test
	afterEach(async function () {
		const currentTest = this.currentTest;
		if (!currentTest) {
			return;
		}

		const failed = currentTest.state === 'failed';
		const testTitle = currentTest.title;
		logger.log('');
		if (failed) {
			logger.log(`>>> !!! FAILURE !!! Test end: '${testTitle}' !!! FAILURE !!! <<<`);
		} else {
			logger.log(`>>> Test end: '${testTitle}' <<<`);
		}
		logger.log('');

		const app: Application = appFn?.() ?? this.app;
		await app?.stopTracing(testTitle.replace(/[^a-z0-9\-]/ig, '_'), failed);
	});
}

let logsCounter = 1;
let crashCounter = 1;

export function suiteLogsPath(options: ApplicationOptions, suiteName: string): string {
	return join(dirname(options.logsPath), `${logsCounter++}_suite_${suiteName.replace(/[^a-z0-9\-]/ig, '_')}`);
}

export function suiteCrashPath(options: ApplicationOptions, suiteName: string): string {
	return join(dirname(options.crashesPath), `${crashCounter++}_suite_${suiteName.replace(/[^a-z0-9\-]/ig, '_')}`);
}

function installAppBeforeHandler(optionsTransform?: (opts: ApplicationOptions) => ApplicationOptions, beforeStart?: (app: Application) => Promise<void> | void) {
	before(async function () {
		const suiteName = this.test?.parent?.title ?? 'unknown';

		this.app = createApp({
			...this.defaultOptions,
			logsPath: suiteLogsPath(this.defaultOptions, suiteName),
			crashesPath: suiteCrashPath(this.defaultOptions, suiteName)
		}, optionsTransform);
		await beforeStart?.(this.app);
		await this.app.start();
	});
}

export function installAppAfterHandler(appFn?: () => Application | undefined, joinFn?: () => Promise<unknown>) {
	after(async function () {
		const app: Application = appFn?.() ?? this.app;
		try {
			if (app) {
				await app.stop();
			}
		} finally {
			if (joinFn) {
				await joinFn();
			}
		}
	});
}

export function createApp(options: ApplicationOptions, optionsTransform?: (opts: ApplicationOptions) => ApplicationOptions): Application {
	if (options.userDataDir) {
		options = { ...options, userDataDir: getRandomUserDataDir(options.userDataDir) };
	}

	if (optionsTransform) {
		options = optionsTransform({ ...options });
	}

	const app = new Application(options);

	return app;
}

export function getRandomUserDataDir(baseUserDataDir: string): string {

	// Pick a random user data dir suffix that is not
	// too long to not run into max path length issues
	// https://github.com/microsoft/vscode/issues/34988
	const userDataPathSuffix = [...Array(8)].map(() => Math.random().toString(36)[3]).join('');

	return baseUserDataDir.concat(`-${userDataPathSuffix}`);
}

export function timeout(i: number) {
	return new Promise<void>(resolve => {
		setTimeout(() => {
			resolve();
		}, i);
	});
}

export async function retryWithRestart(app: Application, testFn: () => Promise<unknown>, retries = 3, timeoutMs = 20000): Promise<unknown> {
	let lastError: Error | undefined = undefined;
	for (let i = 0; i < retries; i++) {
		const result = await Promise.race([
			testFn().then(() => true, error => {
				lastError = error;
				return false;
			}),
			timeout(timeoutMs).then(() => false)
		]);

		if (result) {
			return;
		}

		await app.restart();
	}

	throw lastError ?? new Error('retryWithRestart failed with an unknown error');
}

/**
 * Written by `smoketest.openLocalChat` (`test/smoke/extensions/vscode-smoketest-ext-host`)
 * once the chat view shows the new local chat it opened.
 */
const OPEN_LOCAL_CHAT_DONE_FILE = join(tmpdir(), 'vscode-smoketest-open-local-chat-done.txt');

/**
 * Opens a new local chat in the chat view with `smoketest.openLocalChat`, and
 * returns once the view shows it.
 *
 * The command palette closes before the command has run. In a fresh window
 * the command can run seconds later, once the extension host has activated
 * the smoke test extension. Meanwhile the chat view can bind a session of its
 * own, also a local one, and a message sent to it is left running in the
 * background when the command opens its new chat. So wait for the command to
 * finish rather than for the view to show some other local chat.
 */
export async function openLocalChatInChatView(app: Application): Promise<void> {
	fs.rmSync(OPEN_LOCAL_CHAT_DONE_FILE, { force: true });
	const previousSessionResource = await app.workbench.chat.getChatViewSessionResource();
	await app.workbench.quickaccess.runCommand('smoketest.openLocalChat');

	// The command itself waits up to 60 seconds for New Local Chat to be registered.
	const deadline = Date.now() + 90_000;
	while (!fs.existsSync(OPEN_LOCAL_CHAT_DONE_FILE)) {
		if (Date.now() > deadline) {
			throw new Error('Timed out waiting for smoketest.openLocalChat to open a new local chat');
		}
		await timeout(100);
	}

	await app.workbench.chat.waitForNewLocalChatViewSession(previousSessionResource);
}

export interface ITask<T> {
	(): T;
}

export async function retry<T>(task: ITask<Promise<T>>, delay: number, retries: number, onBeforeRetry?: () => Promise<unknown>): Promise<T> {
	let lastError: Error | undefined;

	for (let i = 0; i < retries; i++) {
		try {
			if (i > 0 && typeof onBeforeRetry === 'function') {
				try {
					await onBeforeRetry();
				} catch (error) {
					console.warn(`onBeforeRetry failed with: ${error}`);
				}
			}

			return await task();
		} catch (error) {
			lastError = error as Error;

			await timeout(delay);
		}
	}

	throw lastError;
}
