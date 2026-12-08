const KEY = 'simple-login.token'

export const readToken = (): string | null => sessionStorage.getItem(KEY)
export const saveToken = (token: string): void => sessionStorage.setItem(KEY, token)
export const forgetToken = (): void => sessionStorage.removeItem(KEY)
