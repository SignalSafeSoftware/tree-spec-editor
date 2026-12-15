/**
 * Bootstrap CSS class strings that must not appear in runtime graph-editor markup.
 * Matches are limited to whole-class tokens (not graph-editor-* substrings).
 */
export const BOOTSTRAP_CLASS_DENYLIST = [
    'card-header',
    'card-body',
    'list-group',
    'list-group-item',
    'list-group-flush',
    'btn-group',
    'btn-light',
    'btn btn-',
    'badge bg-',
    'dropdown-menu',
    'dropdown-item',
    'bg-primary-subtle',
    'bg-body-secondary',
    'border-warning',
    'border-danger',
    'd-flex',
    'text-muted',
    'text-danger',
    'fw-bold',
    'shadow-sm',
    'visually-hidden',
    'list-unstyled',
    'bi bi-',
    'handle-bg-',
    'font-size-',
    'h-70vh',
    'w-180',
    'min-w-0',
    'flex-shrink-0',
    'flex-grow-1',
    'flex-fill',
    'text-break',
    'text-start',
    'text-end',
    'align-items-end',
    'ms-auto',
    'me-2',
    'mb-0',
    'mb-1',
    'mb-2',
    'mb-3',
    'mt-0',
    'mt-1',
    'mt-2',
    'mt-3',
    'py-2',
    'py-3',
    'px-3',
    'pt-2',
    'flex-wrap',
    'align-top',
    'm-0',
] as const;

export function classNameContainsBootstrapToken(className: unknown): string | null {
    if (typeof className !== 'string') return null;
    const tokens = className.split(/\s+/);
    for (const token of tokens) {
        for (const denied of BOOTSTRAP_CLASS_DENYLIST) {
            if (denied.endsWith('-') || denied.includes(' ')) {
                if (className.includes(denied)) return denied;
                continue;
            }
            if (token === denied || token.startsWith(`${denied}-`)) {
                return denied;
            }
        }
        if (token === 'card' || token === 'badge' || token === 'btn' || token === 'rounded') {
            return token;
        }
    }
    return null;
}

export function collectBootstrapViolations(container: ParentNode): string[] {
    return Array.from(container.querySelectorAll('[class]')).flatMap((element) => {
        const match = classNameContainsBootstrapToken(element.getAttribute('class'));
        return match === null ? [] : [match];
    });
}
