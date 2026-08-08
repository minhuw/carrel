/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import * as sinon from 'sinon';
import * as DOM from '../../../../../base/browser/dom.js';
import { Delayer, timeout } from '../../../../../base/common/async.js';
import { Emitter, Event } from '../../../../../base/common/event.js';
import { toDisposable } from '../../../../../base/common/lifecycle.js';
import { URI } from '../../../../../base/common/uri.js';
import { mock } from '../../../../../base/test/common/mock.js';
import { runWithFakedTimers } from '../../../../../base/test/common/timeTravelScheduler.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { ConfigurationTarget } from '../../../../../platform/configuration/common/configuration.js';
import { ConfigurationScope } from '../../../../../platform/configuration/common/configurationRegistry.js';
import { TestConfigurationService } from '../../../../../platform/configuration/test/common/testConfigurationService.js';
import { IExtensionGalleryService, IExtensionManagementService } from '../../../../../platform/extensionManagement/common/extensionManagement.js';
import { IUserDataSyncEnablementService } from '../../../../../platform/userDataSync/common/userDataSync.js';
import { ILayoutSettings } from '../../../../services/configuration/common/configuration.js';
import { IEditorGroupsService } from '../../../../services/editor/common/editorGroupsService.js';
import { IPreferencesService, SettingValueType } from '../../../../services/preferences/common/preferences.js';
import { IUserDataSyncWorkbenchService } from '../../../../services/userDataSync/common/userDataSync.js';
import { workbenchInstantiationService } from '../../../../test/browser/workbenchTestServices.js';
import { SuggestEnabledInputWithHistory } from '../../../codeEditor/browser/suggestEnabledInput/suggestEnabledInput.js';
import { IPreferencesSearchService } from '../../common/preferences.js';
import { isSettingsSearchUpToDate, SettingsEditor2 } from '../../browser/settingsEditor2.js';
import { SettingsTarget, SettingsTargetsWidget } from '../../browser/preferencesWidgets.js';

suite('SettingsTargetsWidget layout', () => {
	const store = ensureNoDisposablesAreLeakedInTestSuite();


	test('the focus in the Layout tab goes to the User tab as the tab hides, as no named layout is active anymore, and the focus elsewhere stays', () => {
		const onDidChangeLayoutSettings = store.add(new Emitter<void>());
		const configuration = new class extends TestConfigurationService {
			readonly onDidChangeLayoutSettings = onDidChangeLayoutSettings.event;
			layoutSettings: ILayoutSettings | undefined;
		}();
		store.add(configuration.onDidChangeConfigurationEmitter);
		const instantiationService = workbenchInstantiationService({ configurationService: () => configuration }, store);
		const parent = DOM.append(document.body, DOM.$('div'));
		store.add(toDisposable(() => parent.remove()));
		const outside = DOM.append(parent, DOM.$('input'));
		const widget = store.add(instantiationService.createInstance(SettingsTargetsWidget, parent, undefined));
		const tab = (label: string) => [...parent.querySelectorAll<HTMLElement>('.action-label')].find(element => element.textContent?.startsWith(label))!;
		const setLayout = (name: string | undefined) => {
			configuration.layoutSettings = name ? { name, resource: URI.file(`/layouts/${name}/settings.json`) } : undefined;
			onDidChangeLayoutSettings.fire();
		};
		const focused = () => DOM.getActiveElement() === outside ? 'outside' : DOM.getActiveElement()?.textContent;

		setLayout('Debug');
		widget.updateTarget(ConfigurationTarget.LAYOUT);
		tab('Layout').focus();
		setLayout(undefined);
		const tabFocused = { target: widget.settingsTarget, focused: focused() };

		setLayout('Debug');
		widget.updateTarget(ConfigurationTarget.LAYOUT);
		outside.focus();
		setLayout(undefined);

		assert.deepStrictEqual({ tabFocused, focusedElsewhere: { target: widget.settingsTarget, focused: focused() } }, {
			tabFocused: { target: ConfigurationTarget.USER_LOCAL, focused: 'User' },
			focusedElsewhere: { target: ConfigurationTarget.USER_LOCAL, focused: 'outside' },
		});
	});
});

suite('SettingsEditor2', () => {
	const store = ensureNoDisposablesAreLeakedInTestSuite();

	teardown(() => sinon.restore());

	suite('Layout settings', () => {
		test('a change is written to the settings target and the named layout that were shown when it was made', () => runWithFakedTimers({ useFakeTimers: true }, async () => {
			const updates: unknown[][] = [];
			const configuration = new class extends TestConfigurationService {
				readonly onDidChangeRestrictedSettings = Event.None;
				readonly onDidChangeLayoutSettings = Event.None;
				layoutSettings: ILayoutSettings | undefined = { name: 'Debug', resource: URI.file('/layouts/debug/settings.json') };
				isSettingAppliedForAllProfiles(): boolean { return false; }
				override async updateValue(key: string, value: unknown, ...rest: unknown[]): Promise<void> { updates.push([key, value, ...rest]); }
			}();
			store.add(configuration.onDidChangeConfigurationEmitter);
			const instantiationService = workbenchInstantiationService({ configurationService: () => configuration }, store);
			instantiationService.stub(IPreferencesService, {});
			instantiationService.stub(IPreferencesSearchService, {});
			instantiationService.stub(IUserDataSyncWorkbenchService, {});
			instantiationService.stub(IUserDataSyncEnablementService, {});
			instantiationService.stub(IExtensionManagementService, { onDidInstallExtensions: Event.None, onDidUninstallExtension: Event.None });
			instantiationService.stub(IExtensionGalleryService, { isEnabled: () => false });
			const editor = store.add(instantiationService.createInstance(class extends SettingsEditor2 {
				override layout(): void { }
			}, instantiationService.get(IEditorGroupsService).activeGroup));
			let settingsTarget: SettingsTarget = ConfigurationTarget.LAYOUT;
			editor['searchWidget'] = new class extends mock<SuggestEnabledInputWithHistory>() { override getValue(): string { return ''; } }();
			editor['settingsTargetsWidget'] = new class extends mock<SettingsTargetsWidget>() { override get settingsTarget(): SettingsTarget { return settingsTarget; } }();
			editor['renderTree'] = () => { };
			editor['reportModifiedSetting'] = () => { };

			// A change made in the Layout tab names the settings file of the layout, so that it is not written to another layout
			editor['onDidChangeSetting']('test.setting', 'debugValue', SettingValueType.String, false, ConfigurationScope.WINDOW);
			await timeout(2000);

			// The Default layout becomes active before a change made in the Layout tab is written
			editor['onDidChangeSetting']('test.setting', 'layoutValue', SettingValueType.String, false, ConfigurationScope.WINDOW);
			configuration.layoutSettings = undefined;
			settingsTarget = ConfigurationTarget.USER_LOCAL;
			await timeout(2000);
			const afterSwitch = updates.slice(1);

			editor['onDidChangeSetting']('test.setting', 'userValue', SettingValueType.String, false, ConfigurationScope.WINDOW);
			await timeout(2000);

			assert.deepStrictEqual({ afterSwitch, updates }, {
				afterSwitch: [],
				updates: [
					['test.setting', 'debugValue', { resource: undefined, overrideIdentifiers: undefined }, ConfigurationTarget.LAYOUT, { handleDirtyFile: 'save', layoutSettingsResource: URI.file('/layouts/debug/settings.json') }],
					['test.setting', 'userValue', { resource: undefined, overrideIdentifiers: undefined }, ConfigurationTarget.USER_LOCAL, { handleDirtyFile: 'save' }]
				]
			});
		}));
	});

	suite('isSettingsSearchUpToDate', () => {
		test('allows focus when search is idle and query matches rendered results', () => {
			assert.strictEqual(isSettingsSearchUpToDate(false, 'font', 'font'), true);
			assert.strictEqual(isSettingsSearchUpToDate(false, '', ''), true);
		});

		test('trims the current search value before comparing', () => {
			assert.strictEqual(isSettingsSearchUpToDate(false, 'font', '  font  '), true);
			assert.strictEqual(isSettingsSearchUpToDate(false, 'font', ' font size '), false);
		});

		test('blocks focus while a debounced search is pending', () => {
			assert.strictEqual(isSettingsSearchUpToDate(true, 'font', 'font'), false);
			assert.strictEqual(isSettingsSearchUpToDate(true, '', ''), false);
		});

		test('blocks focus when rendered results are stale', () => {
			assert.strictEqual(isSettingsSearchUpToDate(false, 'font', 'theme'), false);
			assert.strictEqual(isSettingsSearchUpToDate(false, 'font', ''), false);
			assert.strictEqual(isSettingsSearchUpToDate(false, undefined, ''), false);
		});

		test('uses Delayer.isTriggered() return value (regression #327360)', async () => {
			const delayer = store.add(new Delayer<void>(1000));

			assert.strictEqual(delayer.isTriggered(), false);
			assert.strictEqual(isSettingsSearchUpToDate(delayer.isTriggered(), 'font', 'font'), true);

			const pending = assert.rejects(delayer.trigger(() => { }));
			assert.strictEqual(delayer.isTriggered(), true);
			assert.strictEqual(isSettingsSearchUpToDate(delayer.isTriggered(), 'font', 'font'), false);

			delayer.cancel();
			await pending;
			assert.strictEqual(delayer.isTriggered(), false);
			assert.strictEqual(isSettingsSearchUpToDate(delayer.isTriggered(), 'font', 'font'), true);
		});
	});
});
