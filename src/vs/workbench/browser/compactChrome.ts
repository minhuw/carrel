/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { isMacintosh, isNative } from '../../base/common/platform.js';
import { IConfigurationService } from '../../platform/configuration/common/configuration.js';
import { hasNativeTitlebar } from '../../platform/window/common/window.js';
import { WorkbenchLayoutSettings } from './layout.js';

/**
 * Carrel: height (px) of the top inset reserved for the native macOS traffic
 * lights in compact chrome. Single source of truth for the native window
 * control height and the `--carrel-traffic-lights-offset` CSS variable set on
 * the workbench container (see `media/compactChrome.css`).
 */
export const COMPACT_CHROME_TOP_INSET = 35;

/**
 * Carrel: compact chrome is only available on macOS desktop with the custom
 * title bar style (`window.titleBarStyle: custom`, the default). When enabled,
 * the titlebar part is removed from the layout grid and the native traffic
 * lights overlay the top of the workbench; parts receive a top inset via the
 * `compact-chrome` layout class (see compactChrome.css).
 */
export function isCompactChromeEnabled(configurationService: IConfigurationService): boolean {
	return isMacintosh && isNative
		&& configurationService.getValue<boolean>(WorkbenchLayoutSettings.COMPACT_CHROME) === true
		&& !hasNativeTitlebar(configurationService);
}
