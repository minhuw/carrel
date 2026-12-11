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
	'activityBar.activeBorder': '#8B9BF9',
	'activityBar.background': '#1C1F27',
	'activityBar.border': '#FFFFFF1F',
	'activityBar.foreground': '#D7DBE4',
	'activityBar.inactiveForeground': '#98A1B5',
	'activityBarBadge.background': '#8B9BF9',
	'activityBarBadge.foreground': '#1C1F27',
	'badge.background': '#8B9BF9',
	'badge.foreground': '#1C1F27',
	'button.background': '#5563D6',
	'button.border': '#FFFFFF12',
	'button.foreground': '#FFFFFF',
	'button.hoverBackground': '#7A5B30',
	'button.secondaryBackground': '#2A2F3B',
	'button.secondaryForeground': '#D7DBE4',
	'button.secondaryHoverBackground': '#343A48',
	'chat.slashCommandBackground': '#8B9BF933',
	'chat.slashCommandForeground': '#8B9BF9',
	'chat.editedFileForeground': '#8B9BF9',
	'checkbox.background': '#1C1F27',
	'checkbox.border': '#FFFFFF1F',
	'descriptionForeground': '#98A1B5',
	'diffEditor.unchangedRegionBackground': '#1C1F27',
	'dropdown.background': '#1C1F27',
	'dropdown.border': '#FFFFFF1F',
	'dropdown.foreground': '#D7DBE4',
	'dropdown.listBackground': '#22262F',
	'editor.background': '#22262F',
	'editor.foreground': '#D7DBE4',
	'editor.inactiveSelectionBackground': '#38405280',
	'editor.selectionHighlightBackground': '#8B9BF926',
	'editorGroup.border': '#FFFFFF1F',
	'editorGroupHeader.tabsBackground': '#1C1F27',
	'editorGroupHeader.tabsBorder': '#FFFFFF1F',
	'editorGutter.addedBackground': '#9BB89B',
	'editorGutter.deletedBackground': '#C77B7B',
	'editorGutter.modifiedBackground': '#8B9BF9',
	'editorIndentGuide.activeBackground1': '#454C5E',
	'editorIndentGuide.background1': '#2A2F3B',
	'editorLineNumber.activeForeground': '#D7DBE4',
	'editorLineNumber.foreground': '#8B93A7',
	'editorOverviewRuler.border': '#FFFFFF1F',
	'editorSuggestWidget.background': '#1C1F27',
	'editorWidget.background': '#1C1F27',
	'errorForeground': '#D47B7B',
	'focusBorder': '#8B9BF9',
	'foreground': '#D7DBE4',
	'icon.foreground': '#D7DBE4',
	'input.background': '#1C1F27',
	'input.border': '#FFFFFF1F',
	'input.foreground': '#D7DBE4',
	'input.placeholderForeground': '#98A1B5',
	'inputOption.activeBackground': '#8B9BF933',
	'inputOption.activeBorder': '#8B9BF9',
	'inputOption.activeForeground': '#F7F1E6',
	'keybindingLabel.foreground': '#D7DBE4',
	'list.activeSelectionBackground': '#39406E',
	'list.activeSelectionForeground': '#D7DBE4',
	'list.activeSelectionIconForeground': '#D7DBE4',
	'list.focusAndSelectionOutline': '#8B9BF9',
	'list.hoverBackground': '#252A35',
	'menu.border': '#FFFFFF1F',
	'menu.selectionBackground': '#2A2F3B',
	'menu.selectionForeground': '#D7DBE4',
	'notebook.cellBorderColor': '#FFFFFF14',
	'notebook.selectedCellBackground': '#8B9BF926',
	'notificationCenterHeader.background': '#191C23',
	'notificationCenterHeader.foreground': '#D7DBE4',
	'notifications.background': '#1C1F27',
	'notifications.border': '#FFFFFF1F',
	'notifications.foreground': '#D7DBE4',
	'panel.background': '#1C1F27',
	'panel.border': '#FFFFFF1F',
	'panelInput.border': '#FFFFFF1F',
	'panelTitle.activeBorder': '#8B9BF9',
	'panelTitle.activeForeground': '#D7DBE4',
	'panelTitle.inactiveForeground': '#98A1B5',
	'peekViewEditor.matchHighlightBackground': '#8B9BF94D',
	'peekViewResult.background': '#1C1F27',
	'peekViewResult.matchHighlightBackground': '#8B9BF94D',
	'pickerGroup.border': '#FFFFFF1F',
	'pickerGroup.foreground': '#8B9BF9',
	'ports.iconRunningProcessForeground': '#8FBF9A',
	'progressBar.background': '#8B9BF9',
	'quickInput.background': '#1C1F27',
	'quickInput.foreground': '#D7DBE4',
	'searchEditor.textInputBorder': '#FFFFFF1F',
	'settings.dropdownBackground': '#1C1F27',
	'settings.dropdownBorder': '#FFFFFF1F',
	'settings.headerForeground': '#D7DBE4',
	'settings.modifiedItemIndicator': '#8B9BF9',
	'settings.numberInputBorder': '#FFFFFF1F',
	'settings.textInputBorder': '#FFFFFF1F',
	'sideBar.background': '#1C1F27',
	'sideBar.border': '#FFFFFF1F',
	'sideBar.foreground': '#D7DBE4',
	'sideBarSectionHeader.background': '#1C1F27',
	'sideBarSectionHeader.border': '#FFFFFF1F',
	'sideBarSectionHeader.foreground': '#D7DBE4',
	'sideBarTitle.foreground': '#D7DBE4',
	'statusBar.background': '#1C1F27',
	'statusBar.border': '#FFFFFF1F',
	'statusBar.debuggingBackground': '#8A5A36',
	'statusBar.debuggingForeground': '#F7F1E6',
	'statusBar.focusBorder': '#8B9BF9',
	'statusBar.foreground': '#98A1B5',
	'statusBar.noFolderBackground': '#1C1F27',
	'statusBarItem.compactHoverBackground': '#FFFFFF1F',
	'statusBarItem.errorBackground': '#6E3A3A',
	'statusBarItem.focusBorder': '#8B9BF9',
	'statusBarItem.hoverBackground': '#2A2F3B',
	'statusBarItem.prominentBackground': '#2A2F3B',
	'statusBarItem.remoteBackground': '#4653B8',
	'statusBarItem.remoteForeground': '#F7F1E6',
	'tab.activeBackground': '#22262F',
	'tab.activeBorder': '#22262F',
	'tab.activeBorderTop': '#8B9BF9',
	'tab.activeForeground': '#D7DBE4',
	'tab.border': '#FFFFFF1F',
	'tab.hoverBackground': '#22262F',
	'tab.inactiveBackground': '#1C1F27',
	'tab.inactiveForeground': '#98A1B5',
	'tab.lastPinnedBorder': '#FFFFFF33',
	'tab.selectedBackground': '#2A2F3B',
	'tab.selectedBorderTop': '#8B9BF9',
	'tab.selectedForeground': '#D7DBE4',
	'tab.unfocusedActiveBorder': '#22262F',
	'tab.unfocusedActiveBorderTop': '#FFFFFF1F',
	'tab.unfocusedHoverBackground': '#22262F',
	'terminal.foreground': '#D7DBE4',
	'terminal.inactiveSelectionBackground': '#38405280',
	'terminal.tab.activeBorder': '#8B9BF9',
	'terminalCursor.foreground': '#8B9BF9',
	'textBlockQuote.background': '#1C1F27',
	'textBlockQuote.border': '#8B9BF9',
	'textCodeBlock.background': '#1C1F27',
	'textLink.activeForeground': '#A5B4FC',
	'textLink.foreground': '#8B9BF9',
	'textPreformat.background': '#2A2F3B',
	'textPreformat.foreground': '#D7DBE4',
	'textSeparator.foreground': '#98A1B5',
	'titleBar.activeBackground': '#1C1F27',
	'titleBar.activeForeground': '#D7DBE4',
	'titleBar.border': '#FFFFFF1F',
	'titleBar.inactiveBackground': '#1C1F27',
	'titleBar.inactiveForeground': '#98A1B5',
	'welcomePage.tileBackground': '#1C1F27',
	'widget.border': '#FFFFFF1F'
};

export const COLOR_THEME_LIGHT_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#FFFFFF',
	'activityBar.activeBorder': '#3D4BD8',
	'activityBar.background': '#EEF0F4',
	'activityBar.border': '#79849A',
	'activityBar.foreground': '#2B2F3A',
	'activityBar.inactiveForeground': '#565F70',
	'activityBarBadge.background': '#3D4BD8',
	'activityBarBadge.foreground': '#FFFFFF',
	'badge.background': '#3D4BD8',
	'badge.foreground': '#FFFFFF',
	'button.background': '#3D4BD8',
	'button.border': '#1C1F2714',
	'button.foreground': '#FFFFFF',
	'button.hoverBackground': '#3546C9',
	'button.secondaryBackground': '#FFFFFF',
	'button.secondaryForeground': '#2B2F3A',
	'button.secondaryHoverBackground': '#DDE1E8',
	'chat.slashCommandBackground': '#3D4BD833',
	'chat.slashCommandForeground': '#3242BE',
	'chat.editedFileForeground': '#3242BE',
	'checkbox.background': '#EEF0F4',
	'checkbox.border': '#1C1F2726',
	'descriptionForeground': '#565F70',
	'diffEditor.unchangedRegionBackground': '#EEF0F4',
	'dropdown.background': '#EEF0F4',
	'dropdown.border': '#1C1F2726',
	'dropdown.foreground': '#2B2F3A',
	'dropdown.listBackground': '#FBFBFC',
	'editor.background': '#FBFBFC',
	'editor.foreground': '#2B2F3A',
	'editor.inactiveSelectionBackground': '#3D4BD826',
	'editor.selectionHighlightBackground': '#3D4BD826',
	'editorGroup.border': '#79849A',
	'editorGroupHeader.tabsBackground': '#EEF0F4',
	'editorGroupHeader.tabsBorder': '#79849A',
	'editorGutter.addedBackground': '#3E6B35',
	'editorGutter.deletedBackground': '#B34646',
	'editorGutter.modifiedBackground': '#3D4BD8',
	'editorIndentGuide.activeBackground1': '#C3C9D4',
	'editorIndentGuide.background1': '#FFFFFF',
	'editorLineNumber.activeForeground': '#2B2F3A',
	'editorLineNumber.foreground': '#59637A',
	'editorOverviewRuler.border': '#1C1F2714',
	'editorSuggestWidget.background': '#EEF0F4',
	'editorWidget.background': '#EEF0F4',
	'errorForeground': '#B34646',
	'focusBorder': '#3D4BD8',
	'foreground': '#2B2F3A',
	'icon.foreground': '#2B2F3A',
	'input.background': '#EEF0F4',
	'input.border': '#1C1F2726',
	'input.foreground': '#2B2F3A',
	'input.placeholderForeground': '#565F70',
	'inputOption.activeBackground': '#3D4BD833',
	'inputOption.activeBorder': '#3D4BD8',
	'inputOption.activeForeground': '#FFFFFF',
	'keybindingLabel.foreground': '#2B2F3A',
	'list.activeSelectionBackground': '#C9D3FA',
	'list.activeSelectionForeground': '#2B2F3A',
	'list.activeSelectionIconForeground': '#2B2F3A',
	'list.focusAndSelectionOutline': '#3D4BD8',
	'list.hoverBackground': '#E5E8EE',
	'menu.border': '#1C1F2726',
	'menu.selectionBackground': '#FFFFFF',
	'menu.selectionForeground': '#2B2F3A',
	'notebook.cellBorderColor': '#1C1F2726',
	'notebook.selectedCellBackground': '#3D4BD826',
	'notificationCenterHeader.background': '#E6E9EF',
	'notificationCenterHeader.foreground': '#2B2F3A',
	'notifications.background': '#EEF0F4',
	'notifications.border': '#79849A',
	'notifications.foreground': '#2B2F3A',
	'panel.background': '#EEF0F4',
	'panel.border': '#79849A',
	'panelInput.border': '#1C1F2726',
	'panelTitle.activeBorder': '#3D4BD8',
	'panelTitle.activeForeground': '#2B2F3A',
	'panelTitle.inactiveForeground': '#565F70',
	'peekViewEditor.matchHighlightBackground': '#3D4BD84D',
	'peekViewResult.background': '#EEF0F4',
	'peekViewResult.matchHighlightBackground': '#3D4BD84D',
	'pickerGroup.border': '#1C1F2726',
	'pickerGroup.foreground': '#3242BE',
	'ports.iconRunningProcessForeground': '#3E6B35',
	'progressBar.background': '#3D4BD8',
	'quickInput.background': '#EEF0F4',
	'quickInput.foreground': '#2B2F3A',
	'searchEditor.textInputBorder': '#79849A',
	'settings.dropdownBackground': '#EEF0F4',
	'settings.dropdownBorder': '#1C1F2726',
	'settings.headerForeground': '#2B2F3A',
	'settings.modifiedItemIndicator': '#3242BE',
	'settings.numberInputBorder': '#1C1F2726',
	'settings.textInputBorder': '#1C1F2726',
	'sideBar.background': '#EEF0F4',
	'sideBar.border': '#79849A',
	'sideBar.foreground': '#2B2F3A',
	'sideBarSectionHeader.background': '#EEF0F4',
	'sideBarSectionHeader.border': '#79849A',
	'sideBarSectionHeader.foreground': '#2B2F3A',
	'sideBarTitle.foreground': '#2B2F3A',
	'statusBar.background': '#EEF0F4',
	'statusBar.border': '#79849A',
	'statusBar.debuggingBackground': '#8A5A36',
	'statusBar.debuggingForeground': '#FFFFFF',
	'statusBar.focusBorder': '#3D4BD8',
	'statusBar.foreground': '#565F70',
	'statusBar.noFolderBackground': '#EEF0F4',
	'statusBarItem.compactHoverBackground': '#1C1F271A',
	'statusBarItem.errorBackground': '#8F3A3A',
	'statusBarItem.focusBorder': '#3D4BD8',
	'statusBarItem.hoverBackground': '#FFFFFF',
	'statusBarItem.prominentBackground': '#FFFFFF',
	'statusBarItem.remoteBackground': '#7A5F38',
	'statusBarItem.remoteForeground': '#FFFFFF',
	'tab.activeBackground': '#FBFBFC',
	'tab.activeBorder': '#FBFBFC',
	'tab.activeBorderTop': '#3D4BD8',
	'tab.activeForeground': '#2B2F3A',
	'tab.border': '#79849A',
	'tab.hoverBackground': '#FBFBFC',
	'tab.inactiveBackground': '#EEF0F4',
	'tab.inactiveForeground': '#565F70',
	'tab.lastPinnedBorder': '#1C1F2733',
	'tab.selectedBackground': '#FFFFFF',
	'tab.selectedBorderTop': '#3D4BD8',
	'tab.selectedForeground': '#2B2F3A',
	'tab.unfocusedActiveBorder': '#FBFBFC',
	'tab.unfocusedActiveBorderTop': '#1C1F2726',
	'tab.unfocusedHoverBackground': '#FBFBFC',
	'terminal.foreground': '#2B2F3A',
	'terminal.inactiveSelectionBackground': '#3D4BD826',
	'terminal.tab.activeBorder': '#3D4BD8',
	'terminalCursor.foreground': '#3D4BD8',
	'textBlockQuote.background': '#EEF0F4',
	'textBlockQuote.border': '#3D4BD8',
	'textCodeBlock.background': '#EEF0F4',
	'textLink.activeForeground': '#3546C9',
	'textLink.foreground': '#3D4BD8',
	'textPreformat.background': '#FFFFFF',
	'textPreformat.foreground': '#2B2F3A',
	'textSeparator.foreground': '#565F70',
	'titleBar.activeBackground': '#EEF0F4',
	'titleBar.activeForeground': '#2B2F3A',
	'titleBar.border': '#79849A',
	'titleBar.inactiveBackground': '#EEF0F4',
	'titleBar.inactiveForeground': '#565F70',
	'welcomePage.tileBackground': '#EEF0F4',
	'widget.border': '#79849A'
};

export const COLOR_THEME_MIDNIGHT_INITIAL_COLORS = {
	'actionBar.toggledBackground': '#3B4252',
	'activityBar.activeBorder': '#93A5FA',
	'activityBar.background': '#242933',
	'activityBar.border': '#D8DEE91F',
	'activityBar.foreground': '#D8DEE9',
	'activityBar.inactiveForeground': '#A5B0C4',
	'activityBarBadge.background': '#93A5FA',
	'activityBarBadge.foreground': '#242933',
	'badge.background': '#93A5FA',
	'badge.foreground': '#242933',
	'button.background': '#5563D6',
	'button.border': '#D8DEE91F',
	'button.foreground': '#FFFFFF',
	'button.hoverBackground': '#7A5B30',
	'button.secondaryBackground': '#3B4252',
	'button.secondaryForeground': '#D8DEE9',
	'button.secondaryHoverBackground': '#434C5E',
	'chat.slashCommandBackground': '#93A5FA33',
	'chat.slashCommandForeground': '#93A5FA',
	'chat.editedFileForeground': '#93A5FA',
	'checkbox.background': '#242933',
	'checkbox.border': '#D8DEE91F',
	'descriptionForeground': '#A5B0C4',
	'diffEditor.unchangedRegionBackground': '#242933',
	'dropdown.background': '#242933',
	'dropdown.border': '#D8DEE91F',
	'dropdown.foreground': '#D8DEE9',
	'dropdown.listBackground': '#2E3440',
	'editor.background': '#2E3440',
	'editor.foreground': '#D8DEE9',
	'editor.inactiveSelectionBackground': '#4C566A80',
	'editor.selectionHighlightBackground': '#93A5FA26',
	'editorGroup.border': '#D8DEE91F',
	'editorGroupHeader.tabsBackground': '#242933',
	'editorGroupHeader.tabsBorder': '#D8DEE91F',
	'editorGutter.addedBackground': '#A3BE8C',
	'editorGutter.deletedBackground': '#CF8990',
	'editorGutter.modifiedBackground': '#93A5FA',
	'editorIndentGuide.activeBackground1': '#4C566A',
	'editorIndentGuide.background1': '#3B4252',
	'editorLineNumber.activeForeground': '#D8DEE9',
	'editorLineNumber.foreground': '#9AA6BC',
	'editorOverviewRuler.border': '#D8DEE91F',
	'editorSuggestWidget.background': '#242933',
	'editorWidget.background': '#242933',
	'errorForeground': '#CF8990',
	'focusBorder': '#93A5FA',
	'foreground': '#D8DEE9',
	'icon.foreground': '#D8DEE9',
	'input.background': '#242933',
	'input.border': '#D8DEE91F',
	'input.foreground': '#D8DEE9',
	'input.placeholderForeground': '#A5B0C4',
	'inputOption.activeBackground': '#93A5FA33',
	'inputOption.activeBorder': '#93A5FA',
	'inputOption.activeForeground': '#F7F1E6',
	'keybindingLabel.foreground': '#D8DEE9',
	'list.activeSelectionBackground': '#424D6E',
	'list.activeSelectionForeground': '#D8DEE9',
	'list.activeSelectionIconForeground': '#D8DEE9',
	'list.focusAndSelectionOutline': '#93A5FA',
	'list.hoverBackground': '#2F3644',
	'menu.border': '#D8DEE91F',
	'menu.selectionBackground': '#3B4252',
	'menu.selectionForeground': '#D8DEE9',
	'notebook.cellBorderColor': '#D8DEE914',
	'notebook.selectedCellBackground': '#93A5FA26',
	'notificationCenterHeader.background': '#1F242D',
	'notificationCenterHeader.foreground': '#D8DEE9',
	'notifications.background': '#242933',
	'notifications.border': '#D8DEE91F',
	'notifications.foreground': '#D8DEE9',
	'panel.background': '#242933',
	'panel.border': '#D8DEE91F',
	'panelInput.border': '#D8DEE91F',
	'panelTitle.activeBorder': '#93A5FA',
	'panelTitle.activeForeground': '#D8DEE9',
	'panelTitle.inactiveForeground': '#A5B0C4',
	'peekViewEditor.matchHighlightBackground': '#93A5FA4D',
	'peekViewResult.background': '#242933',
	'peekViewResult.matchHighlightBackground': '#93A5FA4D',
	'pickerGroup.border': '#D8DEE91F',
	'pickerGroup.foreground': '#93A5FA',
	'ports.iconRunningProcessForeground': '#A3BE8C',
	'progressBar.background': '#93A5FA',
	'quickInput.background': '#242933',
	'quickInput.foreground': '#D8DEE9',
	'searchEditor.textInputBorder': '#D8DEE91F',
	'settings.dropdownBackground': '#242933',
	'settings.dropdownBorder': '#D8DEE91F',
	'settings.headerForeground': '#D8DEE9',
	'settings.modifiedItemIndicator': '#93A5FA',
	'settings.numberInputBorder': '#D8DEE91F',
	'settings.textInputBorder': '#D8DEE91F',
	'sideBar.background': '#242933',
	'sideBar.border': '#D8DEE91F',
	'sideBar.foreground': '#D8DEE9',
	'sideBarSectionHeader.background': '#242933',
	'sideBarSectionHeader.border': '#D8DEE91F',
	'sideBarSectionHeader.foreground': '#D8DEE9',
	'sideBarTitle.foreground': '#D8DEE9',
	'statusBar.background': '#242933',
	'statusBar.border': '#D8DEE91F',
	'statusBar.debuggingBackground': '#8A5A36',
	'statusBar.debuggingForeground': '#F7F1E6',
	'statusBar.focusBorder': '#93A5FA',
	'statusBar.foreground': '#A5B0C4',
	'statusBar.noFolderBackground': '#242933',
	'statusBarItem.compactHoverBackground': '#FFFFFF1F',
	'statusBarItem.errorBackground': '#5A3038',
	'statusBarItem.focusBorder': '#93A5FA',
	'statusBarItem.hoverBackground': '#3B4252',
	'statusBarItem.prominentBackground': '#3B4252',
	'statusBarItem.remoteBackground': '#4653B8',
	'statusBarItem.remoteForeground': '#F7F1E6',
	'tab.activeBackground': '#2E3440',
	'tab.activeBorder': '#2E3440',
	'tab.activeBorderTop': '#93A5FA',
	'tab.activeForeground': '#D8DEE9',
	'tab.border': '#D8DEE91F',
	'tab.hoverBackground': '#2E3440',
	'tab.inactiveBackground': '#242933',
	'tab.inactiveForeground': '#A5B0C4',
	'tab.lastPinnedBorder': '#D8DEE933',
	'tab.selectedBackground': '#3B4252',
	'tab.selectedBorderTop': '#93A5FA',
	'tab.selectedForeground': '#D8DEE9',
	'tab.unfocusedActiveBorder': '#2E3440',
	'tab.unfocusedActiveBorderTop': '#D8DEE91F',
	'tab.unfocusedHoverBackground': '#2E3440',
	'terminal.foreground': '#D8DEE9',
	'terminal.inactiveSelectionBackground': '#4C566A80',
	'terminal.tab.activeBorder': '#93A5FA',
	'terminalCursor.foreground': '#93A5FA',
	'textBlockQuote.background': '#242933',
	'textBlockQuote.border': '#93A5FA',
	'textCodeBlock.background': '#242933',
	'textLink.activeForeground': '#EBCB8B',
	'textLink.foreground': '#93A5FA',
	'textPreformat.background': '#3B4252',
	'textPreformat.foreground': '#D8DEE9',
	'textSeparator.foreground': '#A5B0C4',
	'titleBar.activeBackground': '#242933',
	'titleBar.activeForeground': '#D8DEE9',
	'titleBar.border': '#D8DEE91F',
	'titleBar.inactiveBackground': '#242933',
	'titleBar.inactiveForeground': '#A5B0C4',
	'welcomePage.tileBackground': '#242933',
	'widget.border': '#FFFFFF1F'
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
