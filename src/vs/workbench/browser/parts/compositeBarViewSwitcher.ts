/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { localize } from '../../../nls.js';
import { $, addDisposableListener, append, EventHelper, EventType, getWindow, isAncestor } from '../../../base/browser/dom.js';
import { Emitter } from '../../../base/common/event.js';
import { StandardKeyboardEvent } from '../../../base/browser/keyboardEvent.js';
import { KeyCode } from '../../../base/common/keyCodes.js';
import { Disposable, DisposableStore } from '../../../base/common/lifecycle.js';
import { Codicon } from '../../../base/common/codicons.js';
import { ThemeIcon } from '../../../base/common/themables.js';
import { IInstantiationService } from '../../../platform/instantiation/common/instantiation.js';
import { IKeybindingService } from '../../../platform/keybinding/common/keybinding.js';
import { IThemeService, IColorTheme } from '../../../platform/theme/common/themeService.js';
import { IHoverService } from '../../../platform/hover/browser/hover.js';
import { IConfigurationService } from '../../../platform/configuration/common/configuration.js';
import { IViewDescriptorService, ViewContainerLocation } from '../../common/views.js';
import { CompositeBarAction, CompositeBarActionViewItem, IActivityHoverOptions, ICompositeBar, ICompositeBarColors } from './compositeBarActions.js';

/**
 * Carrel: always-visible chevron action at the end of the (top) composite bar
 * that opens a dropdown listing every view container of the sidebar location
 * with per-row pin toggles. Stock VS Code only offers the overflow chevron
 * (shown when items do not fit) with a plain context menu.
 */
export class CompositeViewSwitcherAction extends CompositeBarAction {

	constructor(
		private showSwitcher: () => void
	) {
		super({
			id: 'viewSwitcher.action',
			name: localize('viewSwitcher', "View Switcher"),
			classNames: ThemeIcon.asClassNameArray(Codicon.chevronDown)
		});
	}

	override async run(): Promise<void> {
		this.showSwitcher();
	}
}

export class CompositeViewSwitcherActionViewItem extends CompositeBarActionViewItem {

	private readonly switcher: CompositeBarViewSwitcher;

	constructor(
		action: CompositeBarAction,
		compositeBar: ICompositeBar,
		openComposite: (compositeId: string) => void,
		colors: (theme: IColorTheme) => ICompositeBarColors,
		hoverOptions: IActivityHoverOptions,
		@IInstantiationService instantiationService: IInstantiationService,
		@IThemeService themeService: IThemeService,
		@IHoverService hoverService: IHoverService,
		@IConfigurationService configurationService: IConfigurationService,
		@IKeybindingService keybindingService: IKeybindingService,
	) {
		super(action, { icon: true, colors, hasPopup: true, hoverOptions, isTabList: true }, () => true, themeService, hoverService, configurationService, keybindingService);
		this.switcher = this._register(instantiationService.createInstance(CompositeBarViewSwitcher, compositeBar, openComposite));
		// Carrel: keep the chevron's aria-expanded/aria-controls truthful while
		// the switcher popover is open (the stock checked state is unrelated).
		this._register(this.switcher.onDidChangeOpen(open => {
			this.container.setAttribute('aria-expanded', String(open));
			if (open) {
				this.container.setAttribute('aria-controls', this.switcher.containerId);
			} else {
				this.container.removeAttribute('aria-controls');
			}
		}));
	}

	showSwitcher(): void {
		this.switcher.toggle(this.container);
	}
}

class CompositeBarViewSwitcher extends Disposable {

	private static readonly SWITCHER_ID = 'carrel-view-switcher-popover';

	private readonly _onDidChangeOpen = this._register(new Emitter<boolean>());
	/** Fired whenever the popover opens or closes. */
	readonly onDidChangeOpen = this._onDidChangeOpen.event;

	private container: HTMLElement | undefined;
	private anchor: HTMLElement | undefined;
	private readonly showDisposables = this._register(new DisposableStore());

	/** DOM id of the open popover, for the chevron's aria-controls. */
	get containerId(): string {
		return CompositeBarViewSwitcher.SWITCHER_ID;
	}

	constructor(
		private readonly compositeBar: ICompositeBar,
		private readonly openComposite: (compositeId: string) => void,
		@IViewDescriptorService private readonly viewDescriptorService: IViewDescriptorService,
		@IKeybindingService private readonly keybindingService: IKeybindingService,
	) {
		super();
	}

	toggle(anchor: HTMLElement): void {
		if (this.container) {
			this.hide();
		} else {
			this.show(anchor);
		}
	}

	private show(anchor: HTMLElement): void {
		this.hide();

		this.anchor = anchor;
		const targetWindow = getWindow(anchor);
		const workbenchContainer = anchor.closest('.monaco-workbench') as HTMLElement | null ?? targetWindow.document.body;

		const container = append(workbenchContainer, $('.carrel-view-switcher'));
		container.id = CompositeBarViewSwitcher.SWITCHER_ID;
		container.setAttribute('role', 'menu');
		container.setAttribute('aria-label', localize('viewSwitcherLabel', "View Switcher"));
		this.container = container;

		this.renderRows(container);
		this._onDidChangeOpen.fire(true);

		// Position: directly below the composite bar (the chevron's own icon
		// row), overlapping the sidebar's content area with the same left edge
		// and width. Falls back to right-aligning under the chevron when the
		// sidebar is hidden.
		const anchorRect = anchor.getBoundingClientRect();
		const sidebar = workbenchContainer.querySelector('.part.sidebar') as HTMLElement | null;
		const compositeBarContainer = anchor.closest('.composite-bar-container') as HTMLElement | null;
		if (sidebar) {
			const sidebarRect = sidebar.getBoundingClientRect();
			const barRect = compositeBarContainer?.getBoundingClientRect();
			container.style.top = `${barRect ? barRect.bottom : sidebarRect.top}px`;
			container.style.left = `${sidebarRect.left}px`;
			container.style.width = `${sidebarRect.width}px`;
		} else {
			container.style.top = `${anchorRect.bottom + 4}px`;
			container.style.left = `${Math.max(4, anchorRect.right - container.offsetWidth)}px`;
		}

		// Menu keyboard support: roving tabindex on the menuitem buttons with
		// ArrowUp/ArrowDown/Home/End; focus starts on the active (or first)
		// row. Escape (here or at document level) returns focus to the chevron.
		const focusMain = (main: HTMLElement) => {
			for (const m of this.rowMains) {
				m.tabIndex = m === main ? 0 : -1;
			}
			main.focus();
		};
		const currentMain = () => {
			const active = targetWindow.document.activeElement as HTMLElement | null;
			const direct = this.rowMains.indexOf(active as HTMLElement);
			if (direct >= 0) {
				return direct;
			}
			const row = active?.closest<HTMLElement>('.carrel-view-switcher-row');
			return row ? this.rowMains.findIndex(m => m.parentElement === row) : this.rowMains.indexOf(this.initialMain!);
		};
		this.showDisposables.add(addDisposableListener(container, EventType.KEY_DOWN, e => {
			const key = e.key;
			if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') {
				return;
			}
			EventHelper.stop(e, true);
			const count = this.rowMains.length;
			if (!count) {
				return;
			}
			let index = currentMain();
			if (index < 0) {
				index = 0;
			}
			const next = key === 'Home' ? 0
				: key === 'End' ? count - 1
				: key === 'ArrowDown' ? (index + 1) % count
				: (index - 1 + count) % count;
			focusMain(this.rowMains[next]);
		}));
		if (this.initialMain) {
			focusMain(this.initialMain);
		}

		// Dismiss on outside mousedown (clicks on the anchor toggle via the action)
		this.showDisposables.add(addDisposableListener(targetWindow.document, EventType.MOUSE_DOWN, e => {
			const target = e.target as HTMLElement | null;
			if (target && this.container && !isAncestor(target, this.container) && !(this.anchor && isAncestor(target, this.anchor))) {
				this.hide();
			}
		}, true));

		// Dismiss on Escape
		this.showDisposables.add(addDisposableListener(targetWindow.document, EventType.KEY_DOWN, e => {
			const keyEvent = new StandardKeyboardEvent(e);
			if (keyEvent.equals(KeyCode.Escape)) {
				EventHelper.stop(e, true);
				this.hide(true);
			}
		}, true));

		// Dismiss on window blur
		this.showDisposables.add(addDisposableListener(targetWindow, 'blur', () => this.hide()));

		this.showDisposables.add({ dispose: () => { this.container?.remove(); this.container = undefined; this.anchor = undefined; this._onDidChangeOpen.fire(false); } });
	}

	private initialMain: HTMLElement | undefined;
	private rowMains: HTMLElement[] = [];

	private renderRows(container: HTMLElement): void {
		const mains: HTMLElement[] = [];
		this.initialMain = undefined;
		const viewContainers = this.viewDescriptorService.getViewContainersByLocation(ViewContainerLocation.Sidebar);
		// Carrel: pinned containers first (in bar order), then unpinned ones,
		// mirroring the bar-then-rest ordering of the reference design.
		const sorted = [...viewContainers].sort((a, b) => {
			const aPinned = this.compositeBar.isPinned(a.id) ? 0 : 1;
			const bPinned = this.compositeBar.isPinned(b.id) ? 0 : 1;
			return aPinned - bPinned || (a.order ?? 0) - (b.order ?? 0);
		});
		// Carrel: highlight the row of the currently active view (reference design).
		const activeId = this.compositeBar.getActiveCompositeId();
		for (const viewContainer of sorted) {
			const viewContainerModel = this.viewDescriptorService.getViewContainerModel(viewContainer);

			// Carrel: each row is a plain flex wrapper holding a real
			// <button role="menuitem"> (icon + title + keybinding) and its pin
			// toggle as a sibling button. No interactive element is nested
			// inside a menuitem, and the menuitems use a roving tabindex with
			// arrow-key navigation (see the container keydown handler in show()).
			const row = append(container, $('.carrel-view-switcher-row'));
			const main = append(row, $('button.carrel-view-switcher-main', { type: 'button' }));
			main.setAttribute('role', 'menuitem');
			main.tabIndex = -1;
			if (viewContainer.id === activeId) {
				row.classList.add('selected');
				main.setAttribute('aria-current', 'true');
				this.initialMain = main;
			}
			mains.push(main);

			const icon = append(main, $('.carrel-view-switcher-icon'));
			icon.setAttribute('aria-hidden', 'true');
			if (ThemeIcon.isThemeIcon(viewContainer.icon)) {
				icon.classList.add(...ThemeIcon.asClassNameArray(viewContainer.icon));
			} else {
				icon.classList.add(...ThemeIcon.asClassNameArray(Codicon.window));
			}

			const title = append(main, $('span.carrel-view-switcher-title'));
			title.textContent = viewContainerModel.title;

			const keybindingId = viewContainerModel.keybindingId;
			const keybindingLabel = keybindingId ? this.keybindingService.lookupKeybinding(keybindingId)?.getLabel() : undefined;
			if (keybindingLabel) {
				const keybinding = append(main, $('span.carrel-view-switcher-keybinding'));
				keybinding.textContent = keybindingLabel;
			}

			// Carrel: only containers the bar can actually show get a pin toggle —
			// containers gated off by `when`/`hideIfEmpty` are not in the bar's
			// visible items, so toggling them would flip the button with nothing
			// appearing in the bar.
			if (this.compositeBar.isVisible(viewContainer.id)) {
				const pinned = this.compositeBar.isPinned(viewContainer.id);
				// Carrel: real <button> so the pin toggle is keyboard-operable while
				// keeping the exact same visual design (reset in sidebarpart.css).
				const pin = append(row, $(`button.carrel-view-switcher-pin${pinned ? '.pinned' : ''}`, { type: 'button' }));
				pin.classList.add(...ThemeIcon.asClassNameArray(pinned ? Codicon.pinned : Codicon.pin));
				pin.title = pinned ? localize('unpinView', "Unpin from Bar") : localize('pinView', "Pin to Bar");
				pin.setAttribute('aria-label', pin.title);
				pin.setAttribute('aria-pressed', String(pinned));

				const togglePin = () => {
					const nowPinned = this.compositeBar.isPinned(viewContainer.id);
					if (nowPinned) {
						this.compositeBar.unpin(viewContainer.id);
					} else {
						this.compositeBar.pin(viewContainer.id);
					}
					pin.classList.toggle('pinned', !nowPinned);
					pin.classList.remove(...ThemeIcon.asClassNameArray(nowPinned ? Codicon.pinned : Codicon.pin));
					pin.classList.add(...ThemeIcon.asClassNameArray(nowPinned ? Codicon.pin : Codicon.pinned));
					pin.title = !nowPinned ? localize('unpinView', "Unpin from Bar") : localize('pinView', "Pin to Bar");
					pin.setAttribute('aria-label', pin.title);
					pin.setAttribute('aria-pressed', String(!nowPinned));
				};

				// Pin toggle: stay open so several containers can be toggled
				this.showDisposables.add(addDisposableListener(pin, EventType.CLICK, e => {
					EventHelper.stop(e, true);
					togglePin();
				}));
			}

			// Row activation: the main <button> fires click for mouse, Enter
			// and Space alike; opening a view closes the switcher (focus moves
			// to the opened view, so no focus restore here).
			this.showDisposables.add(addDisposableListener(main, EventType.CLICK, () => {
				this.openComposite(viewContainer.id);
				this.hide();
			}));
		}
		if (!this.initialMain && mains.length) {
			this.initialMain = mains[0];
		}
		this.rowMains = mains;
	}

	hide(restoreFocus = false): void {
		const anchor = this.anchor;
		this.showDisposables.clear();
		if (restoreFocus && anchor) {
			const label = anchor.querySelector<HTMLElement>('.action-label');
			if (label) {
				// Action labels carry no tabindex/href of their own (the action
				// bar manages it); make this one programmatically focusable,
				// mirroring what the action bar does for its focused item.
				label.tabIndex = 0;
				label.focus();
			} else {
				anchor.focus();
			}
		}
	}

	override dispose(): void {
		this.hide();
		super.dispose();
	}
}
