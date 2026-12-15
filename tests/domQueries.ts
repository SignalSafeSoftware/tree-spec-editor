type RenderedElement = HTMLElement | SVGElement;

export function filterElements(
    container: ParentNode,
    predicate: (element: RenderedElement) => boolean,
) {
    return Array.from(container.querySelectorAll<RenderedElement>('*')).filter(predicate);
}
function only(elements: RenderedElement[]): RenderedElement {
    if (elements.length !== 1)
        throw new Error(`Expected one rendered element, found ${elements.length}`);
    return elements[0];
}
export function getMatchingElement(
    container: ParentNode,
    predicate: (element: RenderedElement) => boolean,
) {
    return only(filterElements(container, predicate));
}
export function getAllByTag(container: ParentNode, tag: string) {
    return Array.from(container.querySelectorAll<RenderedElement>(tag));
}
export function getByTag(container: ParentNode, tag: string) {
    return only(getAllByTag(container, tag));
}
export function getAllByAttributes(
    container: ParentNode,
    attributes: Record<string, string | boolean | number>,
) {
    return filterElements(container, (element) =>
        Object.entries(attributes).every(([name, value]) => {
            const attribute = name === 'className' ? 'class' : name;
            if (['disabled', 'hidden', 'open'].includes(attribute))
                return element.hasAttribute(attribute) === value;
            return element.getAttribute(attribute) === String(value);
        }),
    );
}
export function getByAttributes(
    container: ParentNode,
    attributes: Record<string, string | boolean | number>,
) {
    return only(getAllByAttributes(container, attributes));
}
export function directText(element: Element): string[] {
    return Array.from(element.childNodes)
        .filter((child) => child.nodeType === Node.TEXT_NODE)
        .map((child) => child.textContent ?? '');
}
export function controlValue(element: Element): string {
    if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLSelectElement ||
        element instanceof HTMLTextAreaElement ||
        element instanceof HTMLOptionElement
    )
        return element.value;
    throw new Error('Expected a form control');
}
export function controlChecked(element: Element): boolean {
    if (element instanceof HTMLInputElement) return element.checked;
    throw new Error('Expected an input control');
}
