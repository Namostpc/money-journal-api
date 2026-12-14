export const bodyRequestUsernameRegex = /^[A-Za-z0-9\-]{3,30}$/
// Capital letter at least once, digit at least once, special character at least once and length from 8 to 128 characters.
export const bodyRequestPasswordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/