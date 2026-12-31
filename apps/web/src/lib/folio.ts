// Display number for the item at position `i` in a list: 0 → '01'.
export const folio = (i: number) => String(i + 1).padStart(2, '0');
