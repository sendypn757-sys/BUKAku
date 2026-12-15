export async function api(path, body, method) {
  const token = JSON.parse(localStorage.getItem('user') || 'null')?.token
  const res = await fetch('/api' + path, {
    method: method || (body ? 'POST' : 'GET'),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || 'Server bermasalah. Pastikan backend berjalan.')
  return data
}
