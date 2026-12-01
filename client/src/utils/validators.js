export const emailOk = (v) => /^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(v);
export const phoneOk = (v) => /^03[0-9]{9}$/.test(v);
export const cnicOk = (v) => /^[0-9]{5}-[0-9]{7}-[0-9]$/.test(v);