/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

/**
 * The Microsoft authentication provider Carrel removed, kept as an identifier so existing
 * session-change matching in callers stays inert instead of talking to a provider that no
 * longer exists. {@link MicrosoftAuthentication} never queries it.
 */
export const MICROSOFT_PROVIDER_ID = 'microsoft';

/** A Microsoft Entra access token and the account it was issued to. */
export interface IMicrosoftToken {
	readonly token: string;
	readonly account: vscode.AuthenticationSessionAccountInformation;
}

/** How to acquire a token: with the user in front of it, or without involving them at all. */
export type IMicrosoftTokenRequest =
	/** May put an account picker, a consent prompt or a whole sign in in front of the user. */
	| {
		readonly silent?: false;
		/** Starts a brand new sign in, forgetting whichever account was remembered as preferred. */
		readonly forceNewSession: boolean;
		/** The identity to mint the token for, when the caller knows which one it needs. */
		readonly account?: vscode.AuthenticationSessionAccountInformation;
	}
	/**
	 * Shows nothing, and takes no for an answer. This is what a background renewal needs: the user
	 * is busy doing something else and did not ask to be interrupted, so a token that cannot be had
	 * on the provider's own is simply not had.
	 */
	| {
		readonly silent: true;
		/** Required: a silent acquisition has no picker to fall back on. */
		readonly account: vscode.AuthenticationSessionAccountInformation;
	};

/**
 * The Microsoft accounts this extension can reach. Everything that talks to the built-in provider
 * goes through here, so a test drives the whole flow without stubbing `vscode.authentication`.
 */
export interface IMicrosoftAuthentication {
	/**
	 * Acquires an Entra access token for the audience GitHub accepts. Resolves to `undefined` when
	 * the user dismisses the Microsoft sign in, or when a silent request cannot be answered.
	 */
	getToken(request: IMicrosoftTokenRequest): Promise<IMicrosoftToken | undefined>;
	/** The Microsoft accounts the user is currently signed in to. */
	getAccounts(): Promise<readonly vscode.AuthenticationSessionAccountInformation[]>;
}

export class MicrosoftAuthentication implements IMicrosoftAuthentication {

	// Carrel ships no 'microsoft' authentication provider, so there are no Microsoft accounts
	// to reach and no Entra token to acquire. Returning `undefined`/empty keeps every caller on
	// its existing "no Microsoft account" path (falling back to the normal GitHub OAuth flow)
	// instead of erroring on a missing provider via `vscode.authentication.getSession`.
	async getToken(_request: IMicrosoftTokenRequest): Promise<IMicrosoftToken | undefined> {
		return undefined;
	}

	async getAccounts(): Promise<readonly vscode.AuthenticationSessionAccountInformation[]> {
		return [];
	}
}
