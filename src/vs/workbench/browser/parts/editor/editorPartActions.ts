/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { isHTMLElement } from '../../../../base/browser/dom.js';
import { status } from '../../../../base/browser/ui/aria/aria.js';
import { localize } from '../../../../nls.js';
import { EditorsOrder } from '../../../common/editor.js';
import { EditorInput } from '../../../common/editor/editorInput.js';
import { IEditorGroup, IEditorGroupsService, IEditorPart } from '../../../services/editor/common/editorGroupsService.js';

/**
 * The name of a part: the accessible name of its region, else the names of
 * its editors.
 */
export function getPartName(part: IEditorPart): string {
	const element = (part as { element?: unknown }).element;
	const label = isHTMLElement(element) ? element.getAttribute('aria-label') : null;

	return label || getPartEditorNames(part) || localize('part', "Part");
}

function getPartEditorNames(part: IEditorPart): string {
	return part.groups.flatMap(group => group.getEditors(EditorsOrder.SEQUENTIAL).map(editor => editor.getName())).join(', ');
}

/**
 * The other parts of the window of a part, not counting a modal part.
 */
export function getOtherPartsOfWindow(editorGroupsService: IEditorGroupsService, part: IEditorPart): IEditorPart[] {
	return editorGroupsService.parts.filter(candidate => candidate !== part && candidate.windowId === part.windowId && candidate !== editorGroupsService.activeModalEditorPart);
}

/**
 * Moves an editor into the active group of a part and announces it.
 */
export function moveEditorToPart(editor: EditorInput, sourceGroup: IEditorGroup, part: IEditorPart): boolean {
	const targetGroup = part.activeGroup;
	if (!sourceGroup.moveEditor(editor, targetGroup)) {
		return false;
	}

	targetGroup.focus();
	status(localize('movedEditorToPart', "Moved {0} to {1}", editor.getName(), getPartName(part)));

	return true;
}
