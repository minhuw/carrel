/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { refineServiceDecorator } from '../../../../platform/instantiation/common/instantiation.js';
import { Event } from '../../../../base/common/event.js';
import { Color } from '../../../../base/common/color.js';
import { IColorTheme, IThemeService, IFileIconTheme, IProductIconTheme } from '../../../../platform/theme/common/themeService.js';
import { ConfigurationTarget } from '../../../../platform/configuration/common/configuration.js';
import { isBoolean, isString } from '../../../../base/common/types.js';
import { IconContribution, IconDefinition } from '../../../../platform/theme/common/iconRegistry.js';
import { ColorScheme, ThemeTypeSelector } from '../../../../platform/theme/common/theme.js';
import { IDisposable } from '../../../../base/common/lifecycle.js';

export const IWorkbenchThemeService = refineServiceDecorator<IThemeService, IWorkbenchThemeService>(IThemeService);

export const THEME_SCOPE_OPEN_PAREN = '[';
export const THEME_SCOPE_CLOSE_PAREN = ']';
export const THEME_SCOPE_WILDCARD = '*';

export const themeScopeRegex = /\[(.+?)\]/g;

export enum ThemeSettings {
	COLOR_THEME = 'workbench.colorTheme',
	FILE_ICON_THEME = 'workbench.iconTheme',
	PRODUCT_ICON_THEME = 'workbench.productIconTheme',
	COLOR_CUSTOMIZATIONS = 'workbench.colorCustomizations',
	TOKEN_COLOR_CUSTOMIZATIONS = 'editor.tokenColorCustomizations',
	SEMANTIC_TOKEN_COLOR_CUSTOMIZATIONS = 'editor.semanticTokenColorCustomizations',

	PREFERRED_DARK_THEME = 'workbench.preferredDarkColorTheme',
	PREFERRED_LIGHT_THEME = 'workbench.preferredLightColorTheme',
	PREFERRED_HC_DARK_THEME = 'workbench.preferredHighContrastColorTheme', /* id kept for compatibility reasons */
	PREFERRED_HC_LIGHT_THEME = 'workbench.preferredHighContrastLightColorTheme',
	DETECT_COLOR_SCHEME = 'window.autoDetectColorScheme',
	DETECT_HC = 'window.autoDetectHighContrast',

	SYSTEM_COLOR_THEME = 'window.systemColorTheme'
}

export namespace ThemeSettingDefaults {
	export const COLOR_THEME_DARK = 'Carrel Dark';
	export const COLOR_THEME_LIGHT = 'Carrel Light';
	export const COLOR_THEME_MIDNIGHT = 'Carrel Midnight';
	export const COLOR_THEME_HC_DARK = 'Carrel Dark High Contrast';
	export const COLOR_THEME_HC_LIGHT = 'Carrel Light High Contrast';

	export const FILE_ICON_THEME = 'vs-seti';
	export const PRODUCT_ICON_THEME = 'Default';
}

/**
 * Migrates legacy theme settings IDs to their current equivalents.
 * Theme IDs were simplified: "Default" prefix was removed from built-in themes,
 * and "Experimental" prefix was replaced when VS Code themes became GA.
 */
export function migrateThemeSettingsId(settingsId: string): string {
	switch (settingsId) {
		case 'Default Dark Modern': return 'Dark Modern';
		case 'Default Light Modern': return 'Light Modern';
		case 'Default Dark+': return 'Dark+';
		case 'Default Light+': return 'Light+';
		case 'Experimental Dark':
		case 'VS Code Dark':
			return ThemeSettingDefaults.COLOR_THEME_DARK;
		case 'Experimental Light':
		case 'VS Code Light':
			return ThemeSettingDefaults.COLOR_THEME_LIGHT;
	}
	return settingsId;
}

export const COLOR_THEME_DARK_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#2A2F3B',
	'activityBar.activeBorder': '#00000000',
	'activityBar.background': '#141414',
	'activityBar.border': '#FFFFFF1F',
	'activityBar.foreground': '#F5F5F5BD',
	'activityBar.inactiveForeground': '#98A1B5',
	'activityBarBadge.background': '#ACCFFF',
	'activityBarBadge.foreground': '#141414',
	'badge.background': '#141414',
	'badge.foreground': '#F5F5F5A8',
	'button.background': '#1372DA',
	'button.border': '#FFFFFF12',
	'button.foreground': '#F5F5F5',
	'button.hoverBackground': '#288AFC',
	'button.secondaryBackground': '#F5F5F524',
	'button.secondaryForeground': '#F5F5F5',
	'button.secondaryHoverBackground': '#F5F5F533',
	'chat.slashCommandBackground': '#F5F5F533',
	'chat.slashCommandForeground': '#F5F5F5',
	'chat.editedFileForeground': '#F5F5F5',
	'checkbox.background': '#1C1F27',
	'checkbox.border': '#FFFFFF1F',
	'descriptionForeground': '#F5F5F5BD',
	'diffEditor.unchangedRegionBackground': '#1C1F27',
	'dropdown.background': '#191919',
	'dropdown.border': '#F5F5F514',
	'dropdown.foreground': '#F5F5F5',
	'dropdown.listBackground': '#22262F',
	'editor.background': '#191919',
	'editor.foreground': '#F5F5F5',
	'editor.inactiveSelectionBackground': '#F5F5F514',
	'editor.selectionHighlightBackground': '#13BAA524',
	'editorGroup.border': '#F5F5F514',
	'editorGroupHeader.tabsBackground': '#141414',
	'editorGroupHeader.tabsBorder': '#F5F5F514',
	'editorGutter.addedBackground': '#9BB89B',
	'editorGutter.deletedBackground': '#C77B7B',
	'editorGutter.modifiedBackground': '#F69F16',
	'editorIndentGuide.activeBackground1': '#454C5E',
	'editorIndentGuide.background1': '#2A2F3B',
	'editorLineNumber.activeForeground': '#D7DBE4',
	'editorLineNumber.foreground': '#F5F5F57C',
	'editorOverviewRuler.border': '#FFFFFF1F',
	'editorSuggestWidget.background': '#1C1F27',
	'editorWidget.background': '#141414',
	'errorForeground': '#D47B7B',
	'focusBorder': '#F5F5F58C',
	'foreground': '#F5F5F5',
	'icon.foreground': '#F5F5F580',
	'input.background': '#191919',
	'input.border': '#F5F5F533',
	'input.foreground': '#F5F5F5',
	'input.placeholderForeground': '#F5F5F57C',
	'inputOption.activeBackground': '#F5F5F524',
	'inputOption.activeBorder': '#14141400',
	'inputOption.activeForeground': '#F7F1E6',
	'keybindingLabel.foreground': '#D7DBE4',
	'list.activeSelectionBackground': '#F5F5F514',
	'list.activeSelectionForeground': '#F5F5F5',
	'list.activeSelectionIconForeground': '#D7DBE4',
	'list.focusAndSelectionOutline': '#00000000',
	'list.hoverBackground': '#F5F5F514',
	'menu.border': '#FFFFFF1F',
	'menu.selectionBackground': '#2A2F3B',
	'menu.selectionForeground': '#D7DBE4',
	'notebook.cellBorderColor': '#FFFFFF14',
	'notebook.selectedCellBackground': '#F5F5F526',
	'notificationCenterHeader.background': '#191C23',
	'notificationCenterHeader.foreground': '#D7DBE4',
	'notifications.background': '#141414',
	'notifications.border': '#F5F5F514',
	'notifications.foreground': '#F5F5F5',
	'panel.background': '#141414',
	'panel.border': '#F5F5F514',
	'panelInput.border': '#FFFFFF1F',
	'panelTitle.activeBorder': '#0B0B2D00',
	'panelTitle.activeForeground': '#D7DBE4',
	'panelTitle.inactiveForeground': '#98A1B5',
	'peekViewEditor.matchHighlightBackground': '#13BAA524',
	'peekViewResult.background': '#1C1F27',
	'peekViewResult.matchHighlightBackground': '#13BAA524',
	'pickerGroup.border': '#FFFFFF1F',
	'pickerGroup.foreground': '#F5F5F5',
	'ports.iconRunningProcessForeground': '#8FBF9A',
	'progressBar.background': '#0D9A57',
	'quickInput.background': '#1C1F27',
	'quickInput.foreground': '#D7DBE4',
	'searchEditor.textInputBorder': '#FFFFFF1F',
	'settings.dropdownBackground': '#1C1F27',
	'settings.dropdownBorder': '#FFFFFF1F',
	'settings.headerForeground': '#D7DBE4',
	'settings.modifiedItemIndicator': '#F5F5F5',
	'settings.numberInputBorder': '#FFFFFF1F',
	'settings.textInputBorder': '#FFFFFF1F',
	'sideBar.background': '#141414',
	'sideBar.border': '#F5F5F514',
	'sideBar.foreground': '#F5F5F5BD',
	'sideBarSectionHeader.background': '#141414',
	'sideBarSectionHeader.border': '#FFFFFF1F',
	'sideBarSectionHeader.foreground': '#F5F5F5BD',
	'sideBarTitle.foreground': '#F5F5F5BD',
	'statusBar.background': '#141414',
	'statusBar.border': '#F5F5F514',
	'statusBar.debuggingBackground': '#141414',
	'statusBar.debuggingForeground': '#F5F5F599',
	'statusBar.focusBorder': '#F5F5F58C',
	'statusBar.foreground': '#F5F5F599',
	'statusBar.noFolderBackground': '#141414',
	'statusBarItem.compactHoverBackground': '#2A2F3B',
	'statusBarItem.errorBackground': '#6E3A3A',
	'statusBarItem.focusBorder': '#F5F5F58C',
	'statusBarItem.hoverBackground': '#2A2F3B',
	'statusBarItem.prominentBackground': '#2A2F3B',
	'statusBarItem.remoteBackground': '#141414',
	'statusBarItem.remoteForeground': '#F5F5F5BD',
	'tab.activeBackground': '#191919',
	'tab.activeBorder': '#191919',
	'tab.activeBorderTop': '#FCFCFC00',
	'tab.activeForeground': '#F5F5F5',
	'tab.border': '#F5F5F51F',
	'tab.hoverBackground': '#F5F5F514',
	'tab.inactiveBackground': '#141414',
	'tab.inactiveForeground': '#F5F5F5BD',
	'tab.lastPinnedBorder': '#FFFFFF33',
	'tab.selectedBackground': '#2A2F3B',
	'tab.selectedBorderTop': '#00000000',
	'tab.selectedForeground': '#D7DBE4',
	'tab.unfocusedActiveBorder': '#191919',
	'tab.unfocusedActiveBorderTop': '#FFFFFF1F',
	'tab.unfocusedHoverBackground': '#22262F',
	'terminal.foreground': '#D7DBE4',
	'terminal.inactiveSelectionBackground': '#38405280',
	'terminal.tab.activeBorder': '#F5F5F58C',
	'terminalCursor.foreground': '#F5F5F5',
	'textBlockQuote.background': '#1C1F27',
	'textBlockQuote.border': '#F5F5F58C',
	'textCodeBlock.background': '#1C1F27',
	'textLink.activeForeground': '#8FBFFF',
	'textLink.foreground': '#8FBFFF',
	'textPreformat.background': '#2A2F3B',
	'textPreformat.foreground': '#D7DBE4',
	'textSeparator.foreground': '#98A1B5',
	'titleBar.activeBackground': '#141414',
	'titleBar.activeForeground': '#F5F5F5A8',
	'titleBar.border': '#F5F5F514',
	'titleBar.inactiveBackground': '#141414',
	'titleBar.inactiveForeground': '#F5F5F580',
	'welcomePage.tileBackground': '#1C1F27',
	'widget.border': '#FFFFFF2A',
};

export const COLOR_THEME_LIGHT_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#FFFFFF',
	'activityBar.activeBorder': '#00000000',
	'activityBar.background': '#FCFCFC',
	'activityBar.border': '#1C1C1C14',
	'activityBar.foreground': '#1C1C1CBD',
	'activityBar.inactiveForeground': '#565F70',
	'activityBarBadge.background': '#054991',
	'activityBarBadge.foreground': '#FCFCFC',
	'badge.background': '#FCFCFC',
	'badge.foreground': '#1C1C1CA8',
	'button.background': '#1680F3',
	'button.border': '#1C1F2714',
	'button.foreground': '#FFFFFF',
	'button.hoverBackground': '#126FD4',
	'button.secondaryBackground': '#1C1C1C24',
	'button.secondaryForeground': '#1C1C1C',
	'button.secondaryHoverBackground': '#1C1C1C33',
	'chat.slashCommandBackground': '#1C1C1C33',
	'chat.slashCommandForeground': '#3242BE',
	'chat.editedFileForeground': '#3242BE',
	'checkbox.background': '#EEF0F4',
	'checkbox.border': '#1C1F2726',
	'descriptionForeground': '#1C1C1CBD',
	'diffEditor.unchangedRegionBackground': '#EEF0F4',
	'dropdown.background': '#FFFFFF',
	'dropdown.border': '#1C1C1C14',
	'dropdown.foreground': '#1C1C1C',
	'dropdown.listBackground': '#FBFBFC',
	'editor.background': '#FFFFFF',
	'editor.foreground': '#1C1C1C',
	'editor.inactiveSelectionBackground': '#1C1C1C14',
	'editor.selectionHighlightBackground': '#13B7A224',
	'editorGroup.border': '#1C1C1C14',
	'editorGroupHeader.tabsBackground': '#FFFFFF',
	'editorGroupHeader.tabsBorder': '#1C1C1C14',
	'editorGutter.addedBackground': '#3E6B35',
	'editorGutter.deletedBackground': '#B34646',
	'editorGutter.modifiedBackground': '#AA6300',
	'editorIndentGuide.activeBackground1': '#C3C9D4',
	'editorIndentGuide.background1': '#FFFFFF',
	'editorLineNumber.activeForeground': '#2B2F3A',
	'editorLineNumber.foreground': '#1C1C1C9C',
	'editorOverviewRuler.border': '#1C1F2714',
	'editorSuggestWidget.background': '#EEF0F4',
	'editorWidget.background': '#FCFCFC',
	'errorForeground': '#B34646',
	'focusBorder': '#1C1C1C8C',
	'foreground': '#1C1C1C',
	'icon.foreground': '#1C1C1CA0',
	'input.background': '#FFFFFF',
	'input.border': '#1C1C1C33',
	'input.foreground': '#1C1C1C',
	'input.placeholderForeground': '#1C1C1C9C',
	'inputOption.activeBackground': '#1C1C1C24',
	'inputOption.activeBorder': '#14141400',
	'inputOption.activeForeground': '#FFFFFF',
	'keybindingLabel.foreground': '#2B2F3A',
	'list.activeSelectionBackground': '#1C1C1C14',
	'list.activeSelectionForeground': '#1C1C1C',
	'list.activeSelectionIconForeground': '#2B2F3A',
	'list.focusAndSelectionOutline': '#00000000',
	'list.hoverBackground': '#1C1C1C14',
	'menu.border': '#1C1F2726',
	'menu.selectionBackground': '#FFFFFF',
	'menu.selectionForeground': '#2B2F3A',
	'notebook.cellBorderColor': '#1C1F2726',
	'notebook.selectedCellBackground': '#1C1C1C26',
	'notificationCenterHeader.background': '#E6E9EF',
	'notificationCenterHeader.foreground': '#2B2F3A',
	'notifications.background': '#FCFCFC',
	'notifications.border': '#1C1C1C14',
	'notifications.foreground': '#1C1C1C',
	'panel.background': '#FCFCFC',
	'panel.border': '#1C1C1C14',
	'panelInput.border': '#1C1F2726',
	'panelTitle.activeBorder': '#0B0B2D00',
	'panelTitle.activeForeground': '#2B2F3A',
	'panelTitle.inactiveForeground': '#565F70',
	'peekViewEditor.matchHighlightBackground': '#13B7A224',
	'peekViewResult.background': '#EEF0F4',
	'peekViewResult.matchHighlightBackground': '#13B7A224',
	'pickerGroup.border': '#1C1F2726',
	'pickerGroup.foreground': '#3242BE',
	'ports.iconRunningProcessForeground': '#3E6B35',
	'progressBar.background': '#10AB61',
	'quickInput.background': '#EEF0F4',
	'quickInput.foreground': '#2B2F3A',
	'searchEditor.textInputBorder': '#1C1F2726',
	'settings.dropdownBackground': '#EEF0F4',
	'settings.dropdownBorder': '#1C1F2726',
	'settings.headerForeground': '#2B2F3A',
	'settings.modifiedItemIndicator': '#3242BE',
	'settings.numberInputBorder': '#1C1F2726',
	'settings.textInputBorder': '#1C1F2726',
	'sideBar.background': '#FCFCFC',
	'sideBar.border': '#1C1C1C14',
	'sideBar.foreground': '#1C1C1CBD',
	'sideBarSectionHeader.background': '#FCFCFC',
	'sideBarSectionHeader.border': '#1C1C1C14',
	'sideBarSectionHeader.foreground': '#1C1C1CBD',
	'sideBarTitle.foreground': '#1C1C1CBD',
	'statusBar.background': '#FCFCFC',
	'statusBar.border': '#1C1C1C14',
	'statusBar.debuggingBackground': '#FCFCFC',
	'statusBar.debuggingForeground': '#1C1C1C99',
	'statusBar.focusBorder': '#1C1C1C8C',
	'statusBar.foreground': '#1C1C1CA1',
	'statusBar.noFolderBackground': '#FCFCFC',
	'statusBarItem.compactHoverBackground': '#FFFFFF',
	'statusBarItem.errorBackground': '#8F3A3A',
	'statusBarItem.focusBorder': '#1C1C1C8C',
	'statusBarItem.hoverBackground': '#FFFFFF',
	'statusBarItem.prominentBackground': '#FFFFFF',
	'statusBarItem.remoteBackground': '#FCFCFC',
	'statusBarItem.remoteForeground': '#1C1C1CBD',
	'tab.activeBackground': '#FFFFFF',
	'tab.activeBorder': '#FFFFFF',
	'tab.activeBorderTop': '#FCFCFC00',
	'tab.activeForeground': '#1C1C1C',
	'tab.border': '#1C1C1C1F',
	'tab.hoverBackground': '#1C1C1C14',
	'tab.inactiveBackground': '#FFFFFF',
	'tab.inactiveForeground': '#1C1C1CBD',
	'tab.lastPinnedBorder': '#1C1F2733',
	'tab.selectedBackground': '#FFFFFF',
	'tab.selectedBorderTop': '#00000000',
	'tab.selectedForeground': '#2B2F3A',
	'tab.unfocusedActiveBorder': '#FFFFFF',
	'tab.unfocusedActiveBorderTop': '#1C1F2726',
	'tab.unfocusedHoverBackground': '#FBFBFC',
	'terminal.foreground': '#2B2F3A',
	'terminal.inactiveSelectionBackground': '#1C1C1C26',
	'terminal.tab.activeBorder': '#1C1C1C8C',
	'terminalCursor.foreground': '#1C1C1C',
	'textBlockQuote.background': '#EEF0F4',
	'textBlockQuote.border': '#1C1C1C8C',
	'textCodeBlock.background': '#EEF0F4',
	'textLink.activeForeground': '#085AB2',
	'textLink.foreground': '#085AB2',
	'textPreformat.background': '#FFFFFF',
	'textPreformat.foreground': '#2B2F3A',
	'textSeparator.foreground': '#565F70',
	'titleBar.activeBackground': '#FCFCFC',
	'titleBar.activeForeground': '#1C1C1CA8',
	'titleBar.border': '#1C1C1C14',
	'titleBar.inactiveBackground': '#FCFCFC',
	'titleBar.inactiveForeground': '#1C1C1CA0',
	'welcomePage.tileBackground': '#EEF0F4',
	'widget.border': '#79849A'
};

export const COLOR_THEME_MIDNIGHT_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#3B4252',
	'activityBar.activeBorder': '#00000000',
	'activityBar.background': '#191c22',
	'activityBar.border': '#D8DEE91F',
	'activityBar.foreground': '#D8DEE9',
	'activityBar.inactiveForeground': '#A5B0C4',
	'activityBarBadge.background': '#88c0d0',
	'activityBarBadge.foreground': '#1d2128',
	'badge.background': '#88c0d0',
	'badge.foreground': '#1d2128',
	'button.background': '#88c0d0',
	'button.border': '#D8DEE91F',
	'button.foreground': '#191c22',
	'button.hoverBackground': '#98d5e7',
	'button.secondaryBackground': '#434c5e',
	'button.secondaryForeground': '#d8dee9',
	'button.secondaryHoverBackground': '#4c566a',
	'chat.slashCommandBackground': '#D8DEE933',
	'chat.slashCommandForeground': '#D8DEE9',
	'chat.editedFileForeground': '#D8DEE9',
	'checkbox.background': '#242933',
	'checkbox.border': '#D8DEE91F',
	'descriptionForeground': '#A5B0C4',
	'diffEditor.unchangedRegionBackground': '#242933',
	'dropdown.background': '#191c22',
	'dropdown.border': '#272c36',
	'dropdown.foreground': '#D8DEE9',
	'dropdown.listBackground': '#2E3440',
	'editor.background': '#1e2127',
	'editor.foreground': '#D8DEE9',
	'editor.inactiveSelectionBackground': '#434c5e77',
	'editor.selectionHighlightBackground': '#434c5ecc',
	'editorGroup.border': '#ffffff0d',
	'editorGroupHeader.tabsBackground': '#191c22',
	'editorGroupHeader.tabsBorder': '#ffffff0d',
	'editorGutter.addedBackground': '#A3BE8C',
	'editorGutter.deletedBackground': '#CF8990',
	'editorGutter.modifiedBackground': '#ebcb8b',
	'editorIndentGuide.activeBackground1': '#4C566A',
	'editorIndentGuide.background1': '#3B4252',
	'editorLineNumber.activeForeground': '#D8DEE9',
	'editorLineNumber.foreground': '#9AA6BC',
	'editorOverviewRuler.border': '#D8DEE91F',
	'editorSuggestWidget.background': '#242933',
	'editorWidget.background': '#191c22',
	'errorForeground': '#CF8990',
	'focusBorder': '#D8DEE98C',
	'foreground': '#D8DEE9',
	'icon.foreground': '#D8DEE9',
	'input.background': '#272c3655',
	'input.border': '#272c36',
	'input.foreground': '#D8DEE9',
	'input.placeholderForeground': '#A5B0C4',
	'inputOption.activeBackground': '#D8DEE933',
	'inputOption.activeBorder': '#88c0d0',
	'inputOption.activeForeground': '#F7F1E6',
	'keybindingLabel.foreground': '#D8DEE9',
	'list.activeSelectionBackground': '#21242b',
	'list.activeSelectionForeground': '#D8DEE9',
	'list.activeSelectionIconForeground': '#D8DEE9',
	'list.focusAndSelectionOutline': '#00000000',
	'list.hoverBackground': '#272c3699',
	'menu.border': '#D8DEE91F',
	'menu.selectionBackground': '#3B4252',
	'menu.selectionForeground': '#D8DEE9',
	'notebook.cellBorderColor': '#D8DEE914',
	'notebook.selectedCellBackground': '#D8DEE926',
	'notificationCenterHeader.background': '#1F242D',
	'notificationCenterHeader.foreground': '#D8DEE9',
	'notifications.background': '#191c22',
	'notifications.border': '#D8DEE91F',
	'notifications.foreground': '#D8DEE9',
	'panel.background': '#191c22',
	'panel.border': '#ffffff0d',
	'panelInput.border': '#D8DEE91F',
	'panelTitle.activeBorder': '#ffffff00',
	'panelTitle.activeForeground': '#D8DEE9',
	'panelTitle.inactiveForeground': '#A5B0C4',
	'peekViewEditor.matchHighlightBackground': '#88c0d0cc',
	'peekViewResult.background': '#242933',
	'peekViewResult.matchHighlightBackground': '#88c0d0cc',
	'pickerGroup.border': '#D8DEE91F',
	'pickerGroup.foreground': '#d8dee9',
	'ports.iconRunningProcessForeground': '#A3BE8C',
	'progressBar.background': '#88c0d0',
	'quickInput.background': '#242933',
	'quickInput.foreground': '#D8DEE9',
	'searchEditor.textInputBorder': '#D8DEE91F',
	'settings.dropdownBackground': '#242933',
	'settings.dropdownBorder': '#D8DEE91F',
	'settings.headerForeground': '#D8DEE9',
	'settings.modifiedItemIndicator': '#D8DEE9',
	'settings.numberInputBorder': '#D8DEE91F',
	'settings.textInputBorder': '#D8DEE91F',
	'sideBar.background': '#191c22',
	'sideBar.border': '#ffffff0d',
	'sideBar.foreground': '#D8DEE9',
	'sideBarSectionHeader.background': '#191c22',
	'sideBarSectionHeader.border': '#D8DEE91F',
	'sideBarSectionHeader.foreground': '#D8DEE9',
	'sideBarTitle.foreground': '#D8DEE9',
	'statusBar.background': '#191c22',
	'statusBar.border': '#ffffff0d',
	'statusBar.debuggingBackground': '#434c5e',
	'statusBar.debuggingForeground': '#d8dee9',
	'statusBar.focusBorder': '#D8DEE98C',
	'statusBar.foreground': '#A5B0C4',
	'statusBar.noFolderBackground': '#191c22',
	'statusBarItem.compactHoverBackground': '#3B4252',
	'statusBarItem.errorBackground': '#5A3038',
	'statusBarItem.focusBorder': '#D8DEE98C',
	'statusBarItem.hoverBackground': '#3B4252',
	'statusBarItem.prominentBackground': '#3B4252',
	'statusBarItem.remoteBackground': '#191C22',
	'statusBarItem.remoteForeground': '#D8DEE9BD',
	'tab.activeBackground': '#1e2127',
	'tab.activeBorder': '#1e2127',
	'tab.activeBorderTop': '#ffffff00',
	'tab.activeForeground': '#D8DEE9',
	'tab.border': '#ffffff0d',
	'tab.hoverBackground': '#88c0d000',
	'tab.inactiveBackground': '#191c22',
	'tab.inactiveForeground': '#A5B0C4',
	'tab.lastPinnedBorder': '#D8DEE933',
	'tab.selectedBackground': '#3B4252',
	'tab.selectedBorderTop': '#00000000',
	'tab.selectedForeground': '#D8DEE9',
	'tab.unfocusedActiveBorder': '#88c0d000',
	'tab.unfocusedActiveBorderTop': '#D8DEE91F',
	'tab.unfocusedHoverBackground': '#2E3440',
	'terminal.foreground': '#D8DEE9',
	'terminal.inactiveSelectionBackground': '#4C566A80',
	'terminal.tab.activeBorder': '#D8DEE98C',
	'terminalCursor.foreground': '#8fbcbb',
	'textBlockQuote.background': '#242933',
	'textBlockQuote.border': '#D8DEE98C',
	'textCodeBlock.background': '#242933',
	'textLink.activeForeground': '#EBCB8B',
	'textLink.foreground': '#8fbcbb',
	'textPreformat.background': '#3B4252',
	'textPreformat.foreground': '#D8DEE9',
	'textSeparator.foreground': '#A5B0C4',
	'titleBar.activeBackground': '#191c22',
	'titleBar.activeForeground': '#D8DEE9',
	'titleBar.border': '#ffffff0d',
	'titleBar.inactiveBackground': '#191c22',
	'titleBar.inactiveForeground': '#A5B0C4',
	'welcomePage.tileBackground': '#242933',
	'widget.border': '#D8DEE92E',
};

// Carrel: cold-start paint maps for the Carrel HC pair. Key-parity with the
// Dark/Light maps above (plus HC-specific keys); values mirror
// extensions/theme-carrel/themes/carrel-*-hc-color-theme.json. Only the keys
// a first paint needs are inventoried here — the full theme extends this.
export const COLOR_THEME_HC_DARK_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#2F3BB8',
	'activityBar.activeBorder': '#8B9BF9',
	'activityBar.background': '#000000',
	'activityBar.border': '#9E9E9E',
	'activityBar.foreground': '#FFFFFF',
	'activityBar.inactiveForeground': '#FFFFFF',
	'activityBarBadge.background': '#2F3BB8',
	'activityBarBadge.foreground': '#FFFFFF',
	'badge.background': '#2F3BB8',
	'badge.foreground': '#FFFFFF',
	'breadcrumb.activeSelectionBackground': '#2F3BB8',
	'breadcrumb.activeSelectionForeground': '#FFFFFF',
	'breadcrumb.foreground': '#FFFFFF',
	'button.background': '#2F3BB8',
	'button.border': '#FFFFFF',
	'button.foreground': '#FFFFFF',
	'button.hoverBackground': '#26339E',
	'button.secondaryBackground': '#000000',
	'button.secondaryForeground': '#FFFFFF',
	'button.secondaryHoverBackground': '#FFFFFF14',
	'chat.editedFileForeground': '#94A3F9',
	'chat.slashCommandBackground': '#091FA533',
	'chat.slashCommandForeground': '#94A3F9',
	'checkbox.background': '#000000',
	'checkbox.border': '#FFFFFF',
	'commandCenter.border': '#9E9E9E',
	'commandCenter.foreground': '#FFFFFF',
	'descriptionForeground': '#FFFFFF',
	'diffEditor.unchangedRegionBackground': '#000000',
	'dropdown.background': '#000000',
	'dropdown.border': '#FFFFFF',
	'dropdown.foreground': '#FFFFFF',
	'dropdown.listBackground': '#000000',
	'editor.background': '#000000',
	'editor.foreground': '#FFFFFF',
	'editor.inactiveSelectionBackground': '#2F3BB859',
	'editor.selectionBackground': '#2F3BB899',
	'editor.selectionHighlightBackground': '#8B9BF94D',
	'editorGroup.border': '#9E9E9E',
	'editorGroupHeader.tabsBackground': '#000000',
	'editorGroupHeader.tabsBorder': '#9E9E9E',
	'editorGutter.addedBackground': '#7BD88F',
	'editorGutter.deletedBackground': '#FF8A80',
	'editorGutter.modifiedBackground': '#8B9BF9',
	'editorIndentGuide.activeBackground1': '#8B9BF973',
	'editorIndentGuide.background1': '#9E9E9E33',
	'editorLineNumber.activeForeground': '#FFFFFF',
	'editorLineNumber.foreground': '#FFFFFF',
	'editorOverviewRuler.border': '#9E9E9E',
	'editorSuggestWidget.background': '#000000',
	'editorWidget.background': '#000000',
	'editorWidget.border': '#9E9E9E',
	'errorForeground': '#FF8A80',
	'focusBorder': '#8B9BF9',
	'foreground': '#FFFFFF',
	'icon.foreground': '#FFFFFF',
	'input.background': '#000000',
	'input.border': '#FFFFFF',
	'input.foreground': '#FFFFFF',
	'input.placeholderForeground': '#AEBDE0',
	'inputOption.activeBackground': '#2F3BB8',
	'inputOption.activeBorder': '#8B9BF9',
	'inputOption.activeForeground': '#FFFFFF',
	'keybindingLabel.foreground': '#FFFFFF',
	'list.activeSelectionBackground': '#2F3BB8',
	'list.activeSelectionForeground': '#FFFFFF',
	'list.activeSelectionIconForeground': '#AEBDE0',
	'list.focusAndSelectionOutline': '#94A3F9',
	'list.hoverBackground': '#26339E',
	'menu.background': '#000000',
	'menu.border': '#FFFFFF',
	'menu.foreground': '#FFFFFF',
	'menu.selectionBackground': '#2F3BB8',
	'menu.selectionForeground': '#FFFFFF',
	'notebook.cellBorderColor': '#9E9E9ECC',
	'notebook.selectedCellBackground': '#091FA526',
	'notification.background': '#000000',
	'notification.foreground': '#FFFFFF',
	'notificationCenterHeader.background': '#30477E',
	'notificationCenterHeader.foreground': '#FFFFFF',
	'notifications.background': '#000000',
	'notifications.border': '#FFFFFF',
	'notifications.foreground': '#FFFFFF',
	'panel.background': '#000000',
	'panel.border': '#9E9E9E',
	'panelInput.border': '#9E9E9ECC',
	'panelTitle.activeForeground': '#FFFFFF',
	'panelTitle.activeBorder': '#8B9BF9',
	'panelTitle.inactiveForeground': '#FFFFFF',
	'peekViewEditor.matchHighlightBackground': '#091FA54D',
	'peekViewResult.background': '#30457E',
	'peekViewResult.matchHighlightBackground': '#091FA54D',
	'pickerGroup.border': '#9E9E9E',
	'pickerGroup.foreground': '#8B9BF9',
	'ports.iconRunningProcessForeground': '#AEE0B9',
	'progressBar.background': '#8B9BF9',
	'quickInput.background': '#000000',
	'quickInput.foreground': '#FFFFFF',
	'searchEditor.textInputBorder': '#9E9E9ECC',
	'settings.dropdownBackground': '#000000',
	'settings.dropdownBorder': '#FFFFFF',
	'settings.headerForeground': '#FFFFFF',
	'settings.modifiedItemIndicator': '#8B9BF9',
	'settings.numberInputBorder': '#9E9E9ECC',
	'settings.textInputBorder': '#9E9E9ECC',
	'sideBar.background': '#000000',
	'sideBar.border': '#9E9E9E',
	'sideBar.foreground': '#FFFFFF',
	'sideBarSectionHeader.background': '#000000',
	'sideBarSectionHeader.border': '#9E9E9ECC',
	'sideBarSectionHeader.foreground': '#FFFFFF',
	'sideBarTitle.background': '#000000',
	'sideBarTitle.foreground': '#FFFFFF',
	'statusBar.background': '#000000',
	'statusBar.border': '#9E9E9E',
	'statusBar.debuggingBackground': '#8F1D16',
	'statusBar.debuggingForeground': '#FFFFFF',
	'statusBar.focusBorder': '#8B9BF9',
	'statusBar.foreground': '#FFFFFF',
	'statusBar.noFolderBackground': '#000000',
	'statusBarItem.compactHoverBackground': '#30477E',
	'statusBarItem.errorBackground': '#8F1D16',
	'statusBarItem.errorForeground': '#FFFFFF',
	'statusBarItem.focusBorder': '#94A3F9',
	'statusBarItem.hoverBackground': '#FFFFFF26',
	'statusBarItem.prominentBackground': '#2F3BB8',
	'statusBarItem.remoteBackground': '#2F3BB8',
	'statusBarItem.remoteForeground': '#FFFFFF',
	'tab.activeBackground': '#000000',
	'tab.activeBorder': '#AEBDE0',
	'tab.activeBorderTop': '#8B9BF9',
	'tab.activeForeground': '#FFFFFF',
	'tab.border': '#9E9E9E',
	'tab.hoverBackground': '#2F3BB833',
	'tab.inactiveBackground': '#000000',
	'tab.inactiveForeground': '#FFFFFF',
	'tab.lastPinnedBorder': '#9E9E9E',
	'tab.selectedBackground': '#30477E',
	'tab.selectedBorderTop': '#94A3F9',
	'tab.selectedForeground': '#AEBDE0',
	'tab.unfocusedActiveBorder': '#AEBDE0',
	'tab.unfocusedActiveBorderTop': '#8B9BF9',
	'tab.unfocusedHoverBackground': '#2F3BB826',
	'terminal.background': '#000000',
	'terminal.foreground': '#FFFFFF',
	'terminal.inactiveSelectionBackground': '#2F3BB859',
	'terminal.tab.activeBorder': '#8B9BF9',
	'terminalCursor.foreground': '#8B9BF9',
	'textBlockQuote.background': '#30457E',
	'textBlockQuote.border': '#94A3F9',
	'textCodeBlock.background': '#30457E',
	'textLink.activeForeground': '#8B9BF9',
	'textLink.foreground': '#8B9BF9',
	'textPreformat.background': '#30477E',
	'textPreformat.foreground': '#AEBDE0',
	'textSeparator.foreground': '#AEBDE0',
	'titleBar.activeBackground': '#000000',
	'titleBar.activeForeground': '#FFFFFF',
	'titleBar.border': '#9E9E9E',
	'titleBar.inactiveBackground': '#000000',
	'titleBar.inactiveForeground': '#FFFFFF',
	'tree.indentGuidesStroke': '#9E9E9E',
	'welcomePage.tileBackground': '#000000',
	'widget.border': '#FFFFFF',
};

export const COLOR_THEME_HC_LIGHT_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#2F3BB8',
	'activityBar.activeBorder': '#303FD5',
	'activityBar.background': '#FFFFFF',
	'activityBar.border': '#595959',
	'activityBar.foreground': '#000000',
	'activityBar.inactiveForeground': '#000000',
	'activityBarBadge.background': '#2F3BB8',
	'activityBarBadge.foreground': '#FFFFFF',
	'badge.background': '#2F3BB8',
	'badge.foreground': '#FFFFFF',
	'breadcrumb.activeSelectionBackground': '#2F3BB8',
	'breadcrumb.activeSelectionForeground': '#000000',
	'breadcrumb.foreground': '#000000',
	'button.background': '#2F3BB8',
	'button.border': '#000000',
	'button.foreground': '#FFFFFF',
	'button.hoverBackground': '#26339E',
	'button.secondaryBackground': '#FFFFFF',
	'button.secondaryForeground': '#000000',
	'button.secondaryHoverBackground': '#00000014',
	'chat.editedFileForeground': '#202A79',
	'chat.slashCommandBackground': '#C4C8F333',
	'chat.slashCommandForeground': '#202A79',
	'checkbox.background': '#FFFFFF',
	'checkbox.border': '#000000',
	'commandCenter.border': '#595959',
	'commandCenter.foreground': '#000000',
	'descriptionForeground': '#000000',
	'diffEditor.unchangedRegionBackground': '#FFFFFF',
	'dropdown.background': '#FFFFFF',
	'dropdown.border': '#000000',
	'dropdown.foreground': '#000000',
	'dropdown.listBackground': '#FFFFFF',
	'editor.background': '#FFFFFF',
	'editor.foreground': '#000000',
	'editor.inactiveSelectionBackground': '#2F3BB859',
	'editor.selectionBackground': '#2F3BB899',
	'editor.selectionHighlightBackground': '#3D4BD84D',
	'editorGroup.border': '#595959',
	'editorGroupHeader.tabsBackground': '#FFFFFF',
	'editorGroupHeader.tabsBorder': '#595959',
	'editorGutter.addedBackground': '#1B5F2E',
	'editorGutter.deletedBackground': '#A2221B',
	'editorGutter.modifiedBackground': '#3D4BD8',
	'editorIndentGuide.activeBackground1': '#303FD573',
	'editorIndentGuide.background1': '#59595933',
	'editorLineNumber.activeForeground': '#000000',
	'editorLineNumber.foreground': '#000000',
	'editorOverviewRuler.border': '#595959',
	'editorSuggestWidget.background': '#FFFFFF',
	'editorWidget.background': '#FFFFFF',
	'editorWidget.border': '#595959',
	'errorForeground': '#A2221B',
	'focusBorder': '#303FD5',
	'foreground': '#000000',
	'icon.foreground': '#000000',
	'input.background': '#FFFFFF',
	'input.border': '#000000',
	'input.foreground': '#000000',
	'input.placeholderForeground': '#2A426F',
	'inputOption.activeBackground': '#2F3BB8',
	'inputOption.activeBorder': '#303FD5',
	'inputOption.activeForeground': '#FFFFFF',
	'keybindingLabel.foreground': '#000000',
	'list.activeSelectionBackground': '#2F3BB8',
	'list.activeSelectionForeground': '#FFFFFF',
	'list.activeSelectionIconForeground': '#2A3C6F',
	'list.focusAndSelectionOutline': '#1A237F',
	'list.hoverBackground': '#26339E',
	'menu.background': '#FFFFFF',
	'menu.border': '#000000',
	'menu.foreground': '#000000',
	'menu.selectionBackground': '#2F3BB8',
	'menu.selectionForeground': '#FFFFFF',
	'notebook.cellBorderColor': '#2A3D6F26',
	'notebook.selectedCellBackground': '#C4C8F326',
	'notification.background': '#FFFFFF',
	'notification.foreground': '#000000',
	'notificationCenterHeader.background': '#CBD6EB',
	'notificationCenterHeader.foreground': '#000000',
	'notifications.background': '#FFFFFF',
	'notifications.border': '#000000',
	'notifications.foreground': '#000000',
	'panel.background': '#FFFFFF',
	'panel.border': '#595959',
	'panelInput.border': '#2A3D6F26',
	'panelTitle.activeForeground': '#000000',
	'panelTitle.activeBorder': '#303FD5',
	'panelTitle.inactiveForeground': '#000000',
	'peekViewEditor.matchHighlightBackground': '#C4C8F34D',
	'peekViewResult.background': '#CBD6EB',
	'peekViewResult.matchHighlightBackground': '#C4C8F34D',
	'pickerGroup.border': '#595959',
	'pickerGroup.foreground': '#303FD5',
	'ports.iconRunningProcessForeground': '#366F2A',
	'progressBar.background': '#303FD5',
	'quickInput.background': '#FFFFFF',
	'quickInput.foreground': '#000000',
	'searchEditor.textInputBorder': '#2A3D6F26',
	'settings.dropdownBackground': '#FFFFFF',
	'settings.dropdownBorder': '#000000',
	'settings.headerForeground': '#000000',
	'settings.modifiedItemIndicator': '#303FD5',
	'settings.numberInputBorder': '#2A3D6F26',
	'settings.textInputBorder': '#2A3D6F26',
	'sideBar.background': '#FFFFFF',
	'sideBar.border': '#595959',
	'sideBar.foreground': '#000000',
	'sideBarSectionHeader.background': '#FFFFFF',
	'sideBarSectionHeader.border': '#2A416F',
	'sideBarSectionHeader.foreground': '#000000',
	'sideBarTitle.background': '#FFFFFF',
	'sideBarTitle.foreground': '#000000',
	'statusBar.background': '#FFFFFF',
	'statusBar.border': '#595959',
	'statusBar.debuggingBackground': '#9E1B14',
	'statusBar.debuggingForeground': '#FFFFFF',
	'statusBar.focusBorder': '#303FD5',
	'statusBar.foreground': '#000000',
	'statusBar.noFolderBackground': '#FFFFFF',
	'statusBarItem.compactHoverBackground': '#FFFFFF',
	'statusBarItem.errorBackground': '#9E1B14',
	'statusBarItem.errorForeground': '#FFFFFF',
	'statusBarItem.focusBorder': '#1A237F',
	'statusBarItem.hoverBackground': '#00000026',
	'statusBarItem.prominentBackground': '#2F3BB8',
	'statusBarItem.remoteBackground': '#2F3BB8',
	'statusBarItem.remoteForeground': '#FFFFFF',
	'tab.activeBackground': '#FFFFFF',
	'tab.activeBorder': '#2A2A6F',
	'tab.activeBorderTop': '#303FD5',
	'tab.activeForeground': '#000000',
	'tab.border': '#595959',
	'tab.hoverBackground': '#2F3BB833',
	'tab.inactiveBackground': '#FFFFFF',
	'tab.inactiveForeground': '#000000',
	'tab.lastPinnedBorder': '#595959',
	'tab.selectedBackground': '#FFFFFF',
	'tab.selectedBorderTop': '#1A237F',
	'tab.selectedForeground': '#2A3C6F',
	'tab.unfocusedActiveBorder': '#2A2A6F',
	'tab.unfocusedActiveBorderTop': '#3D4BD8',
	'tab.unfocusedHoverBackground': '#2F3BB826',
	'terminal.background': '#FFFFFF',
	'terminal.foreground': '#000000',
	'terminal.inactiveSelectionBackground': '#2F3BB859',
	'terminal.tab.activeBorder': '#303FD5',
	'terminalCursor.foreground': '#303FD5',
	'textBlockQuote.background': '#CBD6EB',
	'textBlockQuote.border': '#1A237F',
	'textCodeBlock.background': '#CBD6EB',
	'textLink.activeForeground': '#303FD5',
	'textLink.foreground': '#303FD5',
	'textPreformat.background': '#FFFFFF',
	'textPreformat.foreground': '#2A3C6F',
	'textSeparator.foreground': '#2A426F',
	'titleBar.activeBackground': '#FFFFFF',
	'titleBar.activeForeground': '#000000',
	'titleBar.border': '#595959',
	'titleBar.inactiveBackground': '#FFFFFF',
	'titleBar.inactiveForeground': '#000000',
	'tree.indentGuidesStroke': '#595959',
	'welcomePage.tileBackground': '#FFFFFF',
	'widget.border': '#000000',
};

export interface IWorkbenchTheme {
	readonly id: string;
	readonly label: string;
	readonly extensionData?: ExtensionData;
	readonly description?: string;
	readonly settingsId: string | null;
}

export interface IWorkbenchColorTheme extends IWorkbenchTheme, IColorTheme {
	readonly settingsId: string;
	readonly tokenColors: ITextMateThemingRule[];
}

export interface IColorMap {
	[id: string]: Color;
}

export interface IWorkbenchFileIconTheme extends IWorkbenchTheme, IFileIconTheme {
}

export interface IWorkbenchProductIconTheme extends IWorkbenchTheme, IProductIconTheme {
	readonly settingsId: string;

	getIcon(icon: IconContribution): IconDefinition | undefined;
}

export type ThemeSettingTarget = ConfigurationTarget | undefined | 'auto' | 'preview';


export interface IWorkbenchThemeService extends IThemeService {
	readonly _serviceBrand: undefined;
	setColorTheme(themeId: string | undefined | IWorkbenchColorTheme, settingsTarget: ThemeSettingTarget): Promise<IWorkbenchColorTheme | null>;
	getColorTheme(): IWorkbenchColorTheme;
	/** Returns the selected theme and user customizations without window-local overlays. */
	getBaseColorTheme(): IWorkbenchColorTheme;
	getColorThemes(): Promise<IWorkbenchColorTheme[]>;
	getMarketplaceColorThemes(publisher: string, name: string, version: string): Promise<IWorkbenchColorTheme[]>;
	readonly onDidColorThemeChange: Event<IWorkbenchColorTheme>;

	/** Applies window-local colors computed from the base theme, without persisting them or changing the selected theme. */
	registerColorThemeOverlay(getColors: (theme: IWorkbenchColorTheme) => IColorMap): IDisposable;

	getPreferredColorScheme(): ColorScheme | undefined;

	setFileIconTheme(iconThemeId: string | undefined | IWorkbenchFileIconTheme, settingsTarget: ThemeSettingTarget): Promise<IWorkbenchFileIconTheme>;
	getFileIconTheme(): IWorkbenchFileIconTheme;
	getFileIconThemes(): Promise<IWorkbenchFileIconTheme[]>;
	getMarketplaceFileIconThemes(publisher: string, name: string, version: string): Promise<IWorkbenchFileIconTheme[]>;
	readonly onDidFileIconThemeChange: Event<IWorkbenchFileIconTheme>;

	setProductIconTheme(iconThemeId: string | undefined | IWorkbenchProductIconTheme, settingsTarget: ThemeSettingTarget): Promise<IWorkbenchProductIconTheme>;
	getProductIconTheme(): IWorkbenchProductIconTheme;
	getProductIconThemes(): Promise<IWorkbenchProductIconTheme[]>;
	getMarketplaceProductIconThemes(publisher: string, name: string, version: string): Promise<IWorkbenchProductIconTheme[]>;
	readonly onDidProductIconThemeChange: Event<IWorkbenchProductIconTheme>;
}

export interface IThemeScopedColorCustomizations {
	[colorId: string]: string;
}

export interface IColorCustomizations {
	[colorIdOrThemeScope: string]: IThemeScopedColorCustomizations | string;
}

export interface IThemeScopedTokenColorCustomizations {
	[groupId: string]: ITextMateThemingRule[] | ITokenColorizationSetting | boolean | string | undefined;
	comments?: string | ITokenColorizationSetting;
	strings?: string | ITokenColorizationSetting;
	numbers?: string | ITokenColorizationSetting;
	keywords?: string | ITokenColorizationSetting;
	types?: string | ITokenColorizationSetting;
	functions?: string | ITokenColorizationSetting;
	variables?: string | ITokenColorizationSetting;
	textMateRules?: ITextMateThemingRule[];
	semanticHighlighting?: boolean; // deprecated, use ISemanticTokenColorCustomizations.enabled instead
}

export interface ITokenColorCustomizations {
	[groupIdOrThemeScope: string]: IThemeScopedTokenColorCustomizations | ITextMateThemingRule[] | ITokenColorizationSetting | boolean | string | undefined;
	comments?: string | ITokenColorizationSetting;
	strings?: string | ITokenColorizationSetting;
	numbers?: string | ITokenColorizationSetting;
	keywords?: string | ITokenColorizationSetting;
	types?: string | ITokenColorizationSetting;
	functions?: string | ITokenColorizationSetting;
	variables?: string | ITokenColorizationSetting;
	textMateRules?: ITextMateThemingRule[];
	semanticHighlighting?: boolean; // deprecated, use ISemanticTokenColorCustomizations.enabled instead
}

export interface IThemeScopedSemanticTokenColorCustomizations {
	[styleRule: string]: ISemanticTokenRules | boolean | undefined;
	enabled?: boolean;
	rules?: ISemanticTokenRules;
}

export interface ISemanticTokenColorCustomizations {
	[styleRuleOrThemeScope: string]: IThemeScopedSemanticTokenColorCustomizations | ISemanticTokenRules | boolean | undefined;
	enabled?: boolean;
	rules?: ISemanticTokenRules;
}

export interface IThemeScopedExperimentalSemanticTokenColorCustomizations {
	[themeScope: string]: ISemanticTokenRules | undefined;
}

export interface IExperimentalSemanticTokenColorCustomizations {
	[styleRuleOrThemeScope: string]: IThemeScopedExperimentalSemanticTokenColorCustomizations | ISemanticTokenRules | undefined;
}

export type IThemeScopedCustomizations =
	IThemeScopedColorCustomizations
	| IThemeScopedTokenColorCustomizations
	| IThemeScopedExperimentalSemanticTokenColorCustomizations
	| IThemeScopedSemanticTokenColorCustomizations;

export type IThemeScopableCustomizations =
	IColorCustomizations
	| ITokenColorCustomizations
	| IExperimentalSemanticTokenColorCustomizations
	| ISemanticTokenColorCustomizations;

export interface ISemanticTokenRules {
	[selector: string]: string | ISemanticTokenColorizationSetting | undefined;
}

export interface ITextMateThemingRule {
	name?: string;
	scope?: string | string[];
	settings: ITokenColorizationSetting;
}

export interface ITokenColorizationSetting {
	foreground?: string;
	background?: string;
	fontStyle?: string; /* [italic|bold|underline|strikethrough] */
	fontFamily?: string;
	fontSize?: number;
	lineHeight?: number;
}

export interface ISemanticTokenColorizationSetting {
	foreground?: string;
	fontStyle?: string; /* [italic|bold|underline|strikethrough] */
	bold?: boolean;
	underline?: boolean;
	strikethrough?: boolean;
	italic?: boolean;
}

export interface ExtensionData {
	extensionId: string;
	extensionPublisher: string;
	extensionName: string;
	extensionIsBuiltin: boolean;
}

export namespace ExtensionData {
	export function toJSONObject(d: ExtensionData | undefined): any {
		return d && { _extensionId: d.extensionId, _extensionIsBuiltin: d.extensionIsBuiltin, _extensionName: d.extensionName, _extensionPublisher: d.extensionPublisher };
	}
	export function fromJSONObject(o: any): ExtensionData | undefined {
		if (o && isString(o._extensionId) && isBoolean(o._extensionIsBuiltin) && isString(o._extensionName) && isString(o._extensionPublisher)) {
			return { extensionId: o._extensionId, extensionIsBuiltin: o._extensionIsBuiltin, extensionName: o._extensionName, extensionPublisher: o._extensionPublisher };
		}
		return undefined;
	}
	export function fromName(publisher: string, name: string, isBuiltin = false): ExtensionData {
		return { extensionPublisher: publisher, extensionId: `${publisher}.${name}`, extensionName: name, extensionIsBuiltin: isBuiltin };
	}
}

export interface IThemeExtensionPoint {
	id: string;
	label?: string;
	description?: string;
	path: string;
	uiTheme?: ThemeTypeSelector;
	_watch: boolean; // unsupported options to watch location
}
