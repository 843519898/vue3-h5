export function getEnv() {
  console.log(import.meta.env.VITE_API_MODE, 'import.meta.env.VITE_API_MODE')
  return import.meta.env.VITE_API_MODE
}
