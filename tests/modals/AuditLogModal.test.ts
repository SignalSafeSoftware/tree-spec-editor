// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AuditLogModal from '../../src/modals/AuditLogModal';
import type { TreeSpecAuditEventItem } from '@signalsafe/tree-spec-editor-core';

import { render as renderDom, act, fireEvent, type RenderResult } from '@testing-library/react';

function makeEvents(): TreeSpecAuditEventItem[] {
    return [
        {
            id: 'e1',
            action: 'publish',
            actor: 42,
            detail: { note: 'first release' },
            created_on: '2026-01-01T00:00:00Z',
        },
        {
            id: 'e2',
            action: 'clone',
            actor: 'system@example.com',
            created_on: '2026-01-02T00:00:00Z',
        },
        {
            id: 'e3',
            action: 'restore',
            created_on: '2026-01-03T00:00:00Z',
        },
    ];
}

let renderer: RenderResult | null = null;

beforeEach(() => {
    renderer = null;
});

afterEach(() => {
    renderer?.unmount();
    renderer = null;
});

describe('AuditLogModal', () => {
    it('renders nothing when show is false', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: false,
                    loadingAudit: false,
                    auditEvents: makeEvents(),
                    onClose: vi.fn(),
                }),
            );
        });
        expect(renderer!.container.firstChild).toBeNull();
    });

    it('renders the loading state when loadingAudit is true', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: true,
                    loadingAudit: true,
                    auditEvents: [],
                    onClose: vi.fn(),
                }),
            );
        });
        const loading = filterElements(
            renderer!.container,
            (n) => n.tagName.toLowerCase() === 'div' && directText(n).includes('Loading…'),
        );
        expect(loading.length).toBeGreaterThanOrEqual(1);
    });

    it('renders the empty state when there are no events', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: true,
                    loadingAudit: false,
                    auditEvents: [],
                    onClose: vi.fn(),
                }),
            );
        });
        const ems = filterElements(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'em' && directText(n).includes('No audit events yet.'),
        );
        expect(ems).toHaveLength(1);
    });

    it('renders one row per audit event with an action badge', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: true,
                    loadingAudit: false,
                    auditEvents: makeEvents(),
                    onClose: vi.fn(),
                }),
            );
        });
        const root = renderer!.container;
        const items = filterElements(root, (n) => n.tagName.toLowerCase() === 'li');
        expect(items).toHaveLength(3);
        const badges = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'span' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('badge'),
        );
        expect(badges).toHaveLength(3);
        const badgeTexts = badges.map((b) => directText(b).join(''));
        expect(badgeTexts).toEqual(expect.arrayContaining(['publish', 'clone', 'restore']));
    });

    it('renders actor for both numeric and string ids; omits actor row when undefined', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: true,
                    loadingAudit: false,
                    auditEvents: makeEvents(),
                    onClose: vi.fn(),
                }),
            );
        });
        const actors = filterElements(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'span' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-text--sm') &&
                directText(n).includes('Actor ID:'),
        );
        // Two of the three events have an actor; the third event omits the actor row.
        expect(actors).toHaveLength(2);
    });

    it('renders detail JSON for events that have a non-empty detail object', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: true,
                    loadingAudit: false,
                    auditEvents: makeEvents(),
                    onClose: vi.fn(),
                }),
            );
        });
        const pres = filterElements(renderer!.container, (n) => n.tagName.toLowerCase() === 'pre');
        // Only the first event has detail; the other two have no detail key or it's missing.
        expect(pres).toHaveLength(1);
        expect(JSON.stringify(directText(pres[0]))).toContain('first release');
    });

    it('fires onClose when the Close button is clicked', async () => {
        const onClose = vi.fn();
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: true,
                    loadingAudit: false,
                    auditEvents: [],
                    onClose,
                }),
            );
        });
        const closeButton = getMatchingElement(
            renderer!.container,
            (n) =>
                n.tagName.toLowerCase() === 'button' &&
                typeof n.getAttribute('class') === 'string' &&
                n.getAttribute('class').includes('graph-editor-btn--neutral'),
        );
        await act(async () => {
            fireEvent.click(closeButton);
        });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('honors title, subtitle, and actorLabel overrides', async () => {
        await act(async () => {
            renderer = renderDom(
                React.createElement(AuditLogModal, {
                    show: true,
                    loadingAudit: false,
                    auditEvents: makeEvents(),
                    onClose: vi.fn(),
                    title: 'Activity',
                    subtitle: 'All actions on this tree.',
                    actorLabel: 'By:',
                }),
            );
        });
        const root = renderer!.container;
        const titles = filterElements(
            root,
            (n) => n.tagName.toLowerCase() === 'h2' && directText(n).includes('Activity'),
        );
        expect(titles).toHaveLength(1);
        const subs = filterElements(
            root,
            (n) =>
                n.tagName.toLowerCase() === 'p' &&
                directText(n).includes('All actions on this tree.'),
        );
        expect(subs).toHaveLength(1);
        const by = filterElements(
            root,
            (n) => n.tagName.toLowerCase() === 'span' && directText(n).includes('By:'),
        );
        expect(by).toHaveLength(2);
    });
});

import { getMatchingElement, filterElements, directText } from '../domQueries';
