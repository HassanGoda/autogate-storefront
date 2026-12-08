// In-memory search text shared by existing header and vehicle finder controls.
// This only carries the term during a mounted page; no customer information,
// passwords or persistent browser storage are involved.
let currentPartTerm = '';

export function rememberPartSearch(value: string) {
    currentPartTerm = value.slice(0, 120);
}

export function getPartSearch(): string {
    return currentPartTerm.trim();
}
