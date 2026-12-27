/** Pages about packages: the list, one package, and paying its installments */
export const isPackagePath = (path: string) => /^\/(ar|en)\/(packages|pay)(\/|$)/.test(path);
