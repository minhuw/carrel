/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { Emitter, Event } from '../../../base/common/event.js';
import { Schemas } from '../../../base/common/network.js';
import { URI } from '../../../base/common/uri.js';
import { mock } from '../../../base/test/common/mock.js';
import { ITextModel } from '../../../editor/common/model.js';
import { IModelService } from '../../../editor/common/services/model.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../base/test/common/utils.js';
import { CommandsRegistry } from '../../../platform/commands/common/commands.js';
import { isIMenuItem, MenuId, MenuRegistry } from '../../../platform/actions/common/actions.js';
import { ServicesAccessor } from '../../../platform/instantiation/common/instantiation.js';
import { ContextKeyService } from '../../../platform/contextkey/browser/contextKeyService.js';
import { IContextKeyService } from '../../../platform/contextkey/common/contextkey.js';
import { TestConfigurationService } from '../../../platform/configuration/test/common/testConfigurationService.js';
import { IWorkspaceContextService, toWorkspaceFolder, WorkbenchState, type IWorkspaceFoldersChangeEvent } from '../../../platform/workspace/common/workspace.js';
import { testIWorkspace } from '../../../platform/workspace/test/common/testWorkspace.js';
import '../../browser/actions/layoutActions.js';
import '../../browser/parts/auxiliarybar/auxiliaryBarActions.js';
import { DEFAULT_EDITOR_PART_OPTIONS } from '../../browser/parts/editor/editor.js';
import { WorkbenchContextKeysHandler } from '../../browser/contextkeys.js';
import { canSwitchUntitledEditor, VirtualWorkspaceContext, WorkbenchScopeContext, WorkspaceHasVirtualContentContext } from '../../common/contextkeys.js';
import { DEFAULT_EDITOR_ASSOCIATION, EditorInputCapabilities } from '../../common/editor.js';
import { EditorInput } from '../../common/editor/editorInput.js';
import { SideBySideEditorInput } from '../../common/editor/sideBySideEditorInput.js';
import { IEditorService } from '../../services/editor/common/editorService.js';
import { IPartVisibilityChangeEvent, IWorkbenchLayoutService, Parts } from '../../services/layout/browser/layoutService.js';
import { IEditorGroupsService } from '../../services/editor/common/editorGroupsService.js';
import { TestLayoutService, workbenchInstantiationService } from './workbenchTestServices.js';

suite('Workbench Context Keys', () => {

	const disposables = ensureNoDisposablesAreLeakedInTestSuite();

	class EditorVisibilityLayoutService extends TestLayoutService {
		readonly emitter = disposables.add(new Emitter<IPartVisibilityChangeEvent>());
		override readonly onDidChangePartVisibility = this.emitter.event;
		editorHidden = false;
		override isVisible(part: Parts): boolean {
			return part === Parts.EDITOR_PART ? !this.editorHidden : true;
		}
	}

	const localFolder = toWorkspaceFolder(URI.file('/local'));
	const virtualFolder = toWorkspaceFolder(URI.parse('test-vfs://provider/virtual'));

	// The handler sets a global context key constant, so a window can construct it only once: a single test covers it.
	function create(layoutService: EditorVisibilityLayoutService) {
		const instantiationService = workbenchInstantiationService(undefined, disposables);
		const contextKeyService = disposables.add(new ContextKeyService(new TestConfigurationService()));
		const onDidChangeWorkspaceFolders = disposables.add(new Emitter<IWorkspaceFoldersChangeEvent>());
		const onDidChangeWorkbenchScope = disposables.add(new Emitter<URI | undefined>());
		let scope: URI | undefined = URI.file('/workspace');
		const workspace = { folders: [localFolder, virtualFolder] };
		instantiationService.stub(IContextKeyService, contextKeyService);
		instantiationService.stub(IWorkspaceContextService, {
			getWorkspace: () => testIWorkspace({ id: 'test', folders: workspace.folders }),
			getWorkbenchState: () => WorkbenchState.WORKSPACE,
			onDidChangeWorkbenchState: Event.None,
			getWorkbenchScope: () => scope,
			onDidChangeWorkbenchScope: onDidChangeWorkbenchScope.event,
			onDidChangeWorkspaceFolders: onDidChangeWorkspaceFolders.event,
		});
		instantiationService.stub(IWorkbenchLayoutService, layoutService);
		instantiationService.stub(IEditorGroupsService, 'partOptions', { ...DEFAULT_EDITOR_PART_OPTIONS });
		disposables.add(instantiationService.createInstance(WorkbenchContextKeysHandler));
		const setFolders = (folders: typeof workspace.folders, event: IWorkspaceFoldersChangeEvent) => {
			workspace.folders = folders;
			onDidChangeWorkspaceFolders.fire(event);
		};
		const setScope = (value: URI | undefined) => {
			scope = value;
			onDidChangeWorkbenchScope.fire(value);
		};
		return { contextKeyService, setFolders, setScope };
	}

	const maximizeActionShown = (contextKeyService: ContextKeyService) => MenuRegistry.getMenuItems(MenuId.AuxiliaryBarTitle)
		.some(item => isIMenuItem(item) && item.command.id === 'workbench.action.toggleMaximizedAuxiliaryBar' && (!item.when || item.when.evaluate(contextKeyService.getContext(null))));

	const snapshot = (contextKeyService: ContextKeyService) => ({
		mainEditorAreaVisible: contextKeyService.getContextKeyValue('mainEditorAreaVisible'),
	});

	test('the editor area key is refreshed once the window restored and then follows part visibility, and the virtual workspace keys follow folder changes', async () => {
		const layoutService = new EditorVisibilityLayoutService();
		let restored!: () => void;
		layoutService.whenRestored = new Promise<void>(resolve => restored = resolve);
		layoutService.editorHidden = true;
		const { contextKeyService, setFolders, setScope } = create(layoutService);
		const scopes = [WorkbenchScopeContext.getValue(contextKeyService)];
		setScope(undefined);
		scopes.push(WorkbenchScopeContext.getValue(contextKeyService));
		setScope(URI.file('/workspace'));
		scopes.push(WorkbenchScopeContext.getValue(contextKeyService));
		assert.deepStrictEqual(scopes, ['workspace', 'all', 'workspace']);
		const workspaceKeys = () => ({
			scheme: VirtualWorkspaceContext.getValue(contextKeyService),
			hasVirtualContent: WorkspaceHasVirtualContentContext.getValue(contextKeyService),
		});
		const mixed = workspaceKeys();
		const atConstruction = { ...snapshot(contextKeyService), maximizeActionShown: maximizeActionShown(contextKeyService) };

		// The layout normalizes a stale hidden editor area to visible while restoring, without an event;
		// the handler re-reads the editor area visibility once restored
		layoutService.editorHidden = false;
		restored();
		await layoutService.whenRestored;
		await Promise.resolve();
		const restoredKeys = { ...snapshot(contextKeyService), maximizeActionShown: maximizeActionShown(contextKeyService) };
		const paletteEnabled = !!MenuRegistry.getCommand('workbench.action.toggleEditorVisibility')?.precondition?.evaluate(contextKeyService.getContext(null));

		layoutService.editorHidden = true;
		layoutService.emitter.fire({ partId: Parts.EDITOR_PART, visible: false });

		setFolders([localFolder], { added: [], removed: [virtualFolder], changed: [] });
		const local = workspaceKeys();
		setFolders([virtualFolder], { added: [virtualFolder], removed: [localFolder], changed: [] });

		assert.deepStrictEqual({ mixed, local, virtual: workspaceKeys() }, {
			mixed: { scheme: '', hasVirtualContent: true },
			local: { scheme: '', hasVirtualContent: false },
			virtual: { scheme: 'test-vfs', hasVirtualContent: true },
		});
		assert.deepStrictEqual({ atConstruction, restoredKeys, paletteEnabled, editorHidden: snapshot(contextKeyService) }, {
			atConstruction: { mainEditorAreaVisible: false, maximizeActionShown: true },
			restoredKeys: { mainEditorAreaVisible: true, maximizeActionShown: true },
			paletteEnabled: true,
			editorHidden: { mainEditorAreaVisible: false },
		});
	});

	test('the editor area toggle delegates to maximizing the panel', async () => {
		const calls: string[] = [];
		const layoutService = new class extends TestLayoutService {
			override toggleMaximizedPanel(): void { calls.push('toggleMaximizedPanel'); }
		};
		const accessor = { get: () => layoutService } as unknown as ServicesAccessor;

		await CommandsRegistry.getCommand('workbench.action.toggleEditorVisibility')!.handler(accessor);
		await CommandsRegistry.getCommand('workbench.action.toggleEditorVisibility')!.handler(accessor);

		assert.deepStrictEqual(calls, ['toggleMaximizedPanel', 'toggleMaximizedPanel']);
	});


	test('canSwitchUntitledEditor distinguishes text-backed editors from binary custom editors', () => {
		const untitled = URI.from({ scheme: Schemas.untitled, path: 'Untitled-1' });
		const file = URI.file('/workspace/example.txt');
		class TestEditorInput extends EditorInput {
			constructor(
				override readonly resource: URI,
				private readonly id: string,
				private readonly caps: EditorInputCapabilities = EditorInputCapabilities.None,
			) {
				super();
			}

			override get typeId(): string { return 'test.editor'; }
			override get editorId(): string { return this.id; }
			override get capabilities(): EditorInputCapabilities { return this.caps; }
		}
		const noModels = new class extends mock<IModelService>() {
			override getModel(): ITextModel | null { return null; }
		};
		const withModel = new class extends mock<IModelService>() {
			override getModel(): ITextModel | null { return new class extends mock<ITextModel>() { }; }
		};
		const defaultUntitled = disposables.add(new TestEditorInput(untitled, DEFAULT_EDITOR_ASSOCIATION.id, EditorInputCapabilities.Untitled));
		const textCustomUntitled = disposables.add(new TestEditorInput(untitled, 'vscode.markdown.editor', EditorInputCapabilities.Untitled | EditorInputCapabilities.UsesTextModel));
		const binaryCustomUntitled = disposables.add(new TestEditorInput(untitled, 'luna.editor', EditorInputCapabilities.Untitled));
		const binaryCustomFile = disposables.add(new TestEditorInput(file, 'luna.editor'));
		const editorService = new class extends mock<IEditorService>() { };
		const splitDefaultUntitled = disposables.add(new SideBySideEditorInput(undefined, undefined, defaultUntitled, defaultUntitled, editorService));
		const splitBinaryUntitled = disposables.add(new SideBySideEditorInput(undefined, undefined, binaryCustomUntitled, binaryCustomUntitled, editorService));

		assert.deepStrictEqual({
			defaultUntitled: canSwitchUntitledEditor(defaultUntitled, noModels),
			splitDefaultUntitled: canSwitchUntitledEditor(splitDefaultUntitled, withModel),
			splitBinaryUntitled: canSwitchUntitledEditor(splitBinaryUntitled, withModel),
			textCustomWithModel: canSwitchUntitledEditor(textCustomUntitled, withModel),
			textCustomWithoutModel: canSwitchUntitledEditor(textCustomUntitled, noModels),
			binaryCustomWithStaleModel: canSwitchUntitledEditor(binaryCustomUntitled, withModel),
			binaryCustomFile: canSwitchUntitledEditor(binaryCustomFile, noModels),
		}, {
			defaultUntitled: true,
			splitDefaultUntitled: true,
			splitBinaryUntitled: false,
			textCustomWithModel: true,
			textCustomWithoutModel: false,
			binaryCustomWithStaleModel: false,
			binaryCustomFile: true,
		});
	});
});
